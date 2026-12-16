const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { mongoose } = require('../config/db');
const { sendEmailOtp, sendSmsOtp } = require('../config/aws');

const JWT_SECRET = process.env.JWT_SECRET || 'vec_admission_secret_key';

// Helper to find user by email or phone in AdmissionDB.Users
const findUserByIdentifier = async (collection, identifier) => {
  const cleanValue = identifier.toString().trim();
  return await collection.findOne({
    $or: [
      { email: cleanValue.toLowerCase() },
      { phone: cleanValue }
    ]
  });
};

// Helper to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, phone: user.phone },
    JWT_SECRET,
    { expiresIn: '1d' }
  );
};

// 1. Login with Email/Phone + Password
const loginWithPassword = async (req, res) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginId = identifier || email || phone;

    if (!loginId || !password) {
      return res.status(400).json({
        error: 'Email or phone and password are required'
      });
    }

    const collection = mongoose.connection.collection('Users');
    const user = await findUserByIdentifier(collection, loginId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.password) {
      return res.status(400).json({
        error: 'Password not set for this account. Please log in with OTP.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const token = generateToken(user);
    const { password: _, otp, otpExpiresAt, ...userData } = user;

    res.json({
      message: 'Login successful',
      token,
      user: userData
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// 2. Generate & Send 6-Digit OTP via AWS SES (Email) or SNS (Phone)
const sendOtp = async (req, res) => {
  try {
    const { identifier, email, phone } = req.body;
    const loginId = identifier || email || phone;

    if (!loginId) {
      return res.status(400).json({ error: 'Email or phone is required' });
    }

    const collection = mongoose.connection.collection('Users');
    const user = await findUserByIdentifier(collection, loginId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // Valid for 5 mins

    await collection.updateOne(
      { _id: user._id },
      { $set: { otp, otpExpiresAt } }
    );

    const isEmail = loginId.toString().includes('@');
    if (isEmail) {
      await sendEmailOtp(user.email, otp);
    } else {
      await sendSmsOtp(user.phone, otp);
    }

    res.json({
      message: `OTP sent successfully to your ${isEmail ? 'email' : 'phone'}`
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send OTP', details: error.message });
  }
};

// 3. Verify OTP & Complete Login
const verifyOtpLogin = async (req, res) => {
  try {
    const { identifier, email, phone, otp } = req.body;
    const loginId = identifier || email || phone;

    if (!loginId || !otp) {
      return res.status(400).json({ error: 'Email or phone and OTP are required' });
    }

    const collection = mongoose.connection.collection('Users');
    const user = await findUserByIdentifier(collection, loginId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.otp || !user.otpExpiresAt) {
      return res.status(400).json({ error: 'No OTP requested. Please request an OTP first.' });
    }

    if (new Date() > new Date(user.otpExpiresAt)) {
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }

    if (user.otp !== otp.toString().trim()) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    // Remove OTP fields after successful login
    await collection.updateOne(
      { _id: user._id },
      { $unset: { otp: '', otpExpiresAt: '' } }
    );

    const token = generateToken(user);
    const { password, otp: _, otpExpiresAt, ...userData } = user;

    res.json({
      message: 'OTP login successful',
      token,
      user: userData
    });
  } catch (error) {
    res.status(500).json({ error: 'OTP verification failed', details: error.message });
  }
};

// 4. Unified Login Handler (routes automatically based on request body)
const login = async (req, res) => {
  if ('password' in req.body) {
    return loginWithPassword(req, res);
  }
  if ('otp' in req.body) {
    return verifyOtpLogin(req, res);
  }
  return sendOtp(req, res);
};

module.exports = {
  login,
  loginWithPassword,
  sendOtp,
  verifyOtpLogin
};