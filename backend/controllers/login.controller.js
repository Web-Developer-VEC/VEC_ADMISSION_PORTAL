const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { mongoose } = require("../config/db");
const { sendEmailOtp, sendSmsOtp } = require("../config/aws");

const JWT_SECRET = process.env.JWT_SECRET || "vec_admission_secret_key";

const findUser = async (collection, { email, phone }) => {
  if (email) {
    return await collection.findOne({ email: email.toString().toLowerCase().trim() });
  }
  if (phone) {
    return await collection.findOne({ phone: phone.toString().trim() });
  }
  return null;
};

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, phone: user.phone },
    JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const loginWithPassword = async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const loginId = email || phone;

    if (!loginId || !password) {
      console.error("[ERROR] Password login: Email/phone and password required");
      return res.status(400).json({ error: "Email or phone and password are required" });
    }

    const collection = mongoose.connection.collection("Users");
    const user = await findUser(collection, { email, phone });

    if (!user) {
      console.error("[ERROR] Login failed: User not found ->", loginId);
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.password) {
      console.error("[ERROR] Login failed: Password not set ->", loginId);
      return res.status(400).json({
        error: "Password not set for this account. Please log in with OTP.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.error("[ERROR] Login failed: Invalid password ->", loginId);
      return res.status(401).json({ error: "Invalid password" });
    }

    const token = generateToken(user);
    const { password: _, otp, otpExpiresAt, ...userData } = user;

    console.log("[SUCCESS] Password login successful:", user.email);
    return res.json({
      message: "Login successful",
      token,
      user: userData,
    });
  } catch (error) {
    console.error("[ERROR] Password login error:", error.message);
    return res.status(500).json({ error: "Server error", details: error.message });
  }
};

const sendOtp = async (req, res) => {
  try {
    const { email, phone } = req.body;
    const loginId = email || phone;

    if (!loginId) {
      console.error("[ERROR] Send OTP: Email or phone is required");
      return res.status(400).json({ error: "Email or phone is required" });
    }

    const collection = mongoose.connection.collection("Users");
    const user = await findUser(collection, { email, phone });

    if (!user) {
      console.error("[ERROR] Send OTP: User not found ->", loginId);
      return res.status(404).json({ error: "User not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await collection.updateOne(
      { _id: user._id },
      { $set: { otp, otpExpiresAt } }
    );

    console.log(`[INFO] Sending login OTP to ${loginId}`);
    if (email) {
      await sendEmailOtp(user.email, otp);
    } else {
      await sendSmsOtp(user.phone, otp);
    }

    console.log(`[SUCCESS] Login OTP sent to ${loginId}`);
    return res.json({
      message: `OTP sent successfully to your ${email ? "email" : "phone"}`,
    });
  } catch (error) {
    console.error("[ERROR] Failed to send login OTP:", error.message);
    return res.status(500).json({ error: "Failed to send OTP", details: error.message });
  }
};

const verifyOtpLogin = async (req, res) => {
  try {
    const { email, phone, otp } = req.body;
    const loginId = email || phone;

    if (!loginId || !otp) {
      console.error("[ERROR] Verify OTP: Email/phone and OTP required");
      return res.status(400).json({ error: "Email or phone and OTP are required" });
    }

    const collection = mongoose.connection.collection("Users");
    const user = await findUser(collection, { email, phone });

    if (!user) {
      console.error("[ERROR] Verify OTP: User not found ->", loginId);
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.otp || !user.otpExpiresAt) {
      console.error("[ERROR] No OTP requested for:", loginId);
      return res.status(400).json({ error: "No OTP requested. Please request an OTP first." });
    }

    if (new Date() > new Date(user.otpExpiresAt)) {
      console.error("[ERROR] Login OTP expired for:", loginId);
      return res.status(400).json({ error: "OTP expired. Please request a new one." });
    }

    if (user.otp !== otp.toString().trim()) {
      console.error("[ERROR] Invalid login OTP for:", loginId);
      return res.status(401).json({ error: "Invalid OTP" });
    }

    await collection.updateOne(
      { _id: user._id },
      { $unset: { otp: "", otpExpiresAt: "" } }
    );

    const token = generateToken(user);
    const { password, otp: _, otpExpiresAt, ...userData } = user;

    console.log("[SUCCESS] OTP login successful:", user.email);
    return res.json({
      message: "OTP login successful",
      token,
      user: userData,
    });
  } catch (error) {
    console.error("[ERROR] OTP login verification failed:", error.message);
    return res.status(500).json({ error: "OTP verification failed", details: error.message });
  }
};

const login = async (req, res) => {
  if ("password" in req.body) {
    return loginWithPassword(req, res);
  }
  if ("otp" in req.body) {
    return verifyOtpLogin(req, res);
  }
  return sendOtp(req, res);
};

module.exports = {
  login,
  loginWithPassword,
  sendOtp,
  verifyOtpLogin,
};
