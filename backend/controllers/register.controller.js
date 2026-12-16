const bcrypt = require('bcryptjs');
const { mongoose } = require('../config/db');
const { sendEmailOtp } = require('../config/aws');

// 1. POST /api/register/send-email-otp — Send 6-digit OTP via AWS SES
const sendEmailVerificationOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const usersCollection = mongoose.connection.collection('Users');
    const existingUser = await usersCollection.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({ error: 'Email is already registered' });
    }

    // Generate 6-digit OTP valid for 5 minutes
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const verificationCollection = mongoose.connection.collection('EmailVerifications');
    await verificationCollection.updateOne(
      { email: cleanEmail },
      {
        $set: {
          email: cleanEmail,
          otp,
          otpExpiresAt,
          verified: false,
          updatedAt: new Date()
        }
      },
      { upsert: true }
    );

    // Send OTP via AWS SES
    await sendEmailOtp(cleanEmail, otp);

    res.json({
      message: 'Verification OTP sent to your email'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send verification OTP', details: error.message });
  }
};

// 2. POST /api/register/verify-email-otp — Validate the Email OTP
const verifyEmailOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const verificationCollection = mongoose.connection.collection('EmailVerifications');
    const record = await verificationCollection.findOne({ email: cleanEmail });

    if (!record || !record.otp || !record.otpExpiresAt) {
      return res.status(400).json({ error: 'No OTP requested for this email' });
    }

    if (new Date() > new Date(record.otpExpiresAt)) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    if (record.otp !== otp.toString().trim()) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    // Mark email as verified and clear OTP fields
    await verificationCollection.updateOne(
      { email: cleanEmail },
      {
        $set: { verified: true, verifiedAt: new Date() },
        $unset: { otp: '', otpExpiresAt: '' }
      }
    );

    res.json({
      message: 'Email verified successfully',
      verified: true
    });
  } catch (error) {
    res.status(500).json({ error: 'OTP verification failed', details: error.message });
  }
};

// 3. POST /api/register — Complete Registration (requires verified email)
const createRegistration = async (req, res) => {
  try {
    const { name, email, phone, state, city, program, course, password } = req.body;

    if (!name || !email || !phone || !state || !city || !program || !course || !password) {
      return res.status(400).json({
        error: 'All fields are required: name, email, phone, state, city, program, course, password'
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const usersCollection = mongoose.connection.collection('Users');

    // Check for duplicate email
    const existing = await usersCollection.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: 'Email is already registered' });
    }

    // Ensure email was verified via OTP
    const verificationCollection = mongoose.connection.collection('EmailVerifications');
    const verifiedRecord = await verificationCollection.findOne({
      email: cleanEmail,
      verified: true
    });

    if (!verifiedRecord) {
      return res.status(403).json({
        error: 'Email is not verified. Please verify your email with OTP first.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newRegistration = {
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      state: state.trim(),
      city: city.trim(),
      program: program.trim(),
      course: course.trim(),
      password: hashedPassword,
      isEmailVerified: true,
      createdAt: new Date()
    };

    const result = await usersCollection.insertOne(newRegistration);

    // Clean up temporary verification record
    await verificationCollection.deleteOne({ email: cleanEmail });

    const { password: _, ...userData } = newRegistration;

    res.status(201).json({
      message: 'Registration saved to MongoDB',
      data: { _id: result.insertedId, ...userData }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// 4. GET /api/register
const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await mongoose.connection
      .collection('Users')
      .find({}, { projection: { password: 0, otp: 0, otpExpiresAt: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch registrations', details: error.message });
  }
};

module.exports = {
  sendEmailVerificationOtp,
  verifyEmailOtp,
  createRegistration,
  getAllRegistrations
};