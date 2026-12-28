const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { mongoose } = require("../config/db");
const { sendEmailOtp, sendSmsOtp } = require("../config/aws");

const JWT_SECRET = process.env.JWT_SECRET || "vec_admission_secret_key";
const VALID_ROLES = ["lead", "admin", "superadmin"];

const normalizeRole = (role) => {
  if (!role) return "";
  return role.toString().toLowerCase().trim().replace(/[\s_-]+/g, "");
};

const resolveLoginInput = (body = {}) => {
  const rawValue =
    body.email ||
    body.phone ||
    body.mobile ||
    body.phoneNumber ||
    body.identifier ||
    body.emailOrPhone ||
    body.username;

  if (!rawValue) return null;

  const clean = rawValue.toString().trim();
  if (!clean) return null;

  return clean.includes("@")
    ? { type: "email", value: clean.toLowerCase() }
    : { type: "phone", value: clean };
};

const findUser = async (collection, loginInput) => {
  if (!loginInput) return null;
  return loginInput.type === "email"
    ? await collection.findOne({ email: loginInput.value })
    : await collection.findOne({ phone: loginInput.value });
};

const checkRequestedRole = (requestedRole, user) => {
  const userRole = normalizeRole(user.role) || "lead";
  if (!requestedRole) return { ok: true, userRole };

  const normalizedRequested = normalizeRole(requestedRole);
  if (!VALID_ROLES.includes(normalizedRequested)) {
    return {
      ok: false,
      status: 400,
      error: "Invalid role. Allowed roles: lead, admin, superadmin",
    };
  }

  if (normalizedRequested === "admin" && userRole === "superadmin") {
    return { ok: true, userRole };
  }

  if (normalizedRequested !== userRole) {
    return {
      ok: false,
      status: 403,
      error: `Access denied. This account is registered as ${userRole}.`,
    };
  }

  return { ok: true, userRole };
};

const generateToken = (user, role) => {
  return jwt.sign(
    { id: user._id, email: user.email, phone: user.phone, role },
    JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const loginWithPassword = async (req, res) => {
  try {
    const loginInput = resolveLoginInput(req.body);
    const { password, role } = req.body;

    if (!loginInput || !password) {
      console.error("[ERROR] Password login: Email/phone and password required");
      return res.status(400).json({ error: "Email or phone and password are required" });
    }

    const collection = mongoose.connection.collection("Users");
    const user = await findUser(collection, loginInput);

    if (!user) {
      console.error("[ERROR] Login failed: User not found ->", loginInput.value);
      return res.status(404).json({ error: "User not found. Please register first." });
    }

    const roleCheck = checkRequestedRole(role, user);
    if (!roleCheck.ok) {
      console.error(
        `[ERROR] Login role mismatch for ${loginInput.value}: DB role='${user.role || "missing (defaults to lead)"}', requested='${role}'`
      );
      return res.status(roleCheck.status).json({ error: roleCheck.error });
    }

    if (!user.password) {
      console.error("[ERROR] Login failed: Password not set ->", loginInput.value);
      return res.status(400).json({
        error: "Password not set for this account. Please log in with OTP.",
      });
    }

    const isMatch = await bcrypt.compare(password.toString(), user.password);
    if (!isMatch) {
      console.error("[ERROR] Login failed: Invalid password ->", loginInput.value);
      return res.status(401).json({ error: "Invalid password" });
    }

    const token = generateToken(user, roleCheck.userRole);
    const { password: _, otp, otpExpiresAt, ...userData } = user;

    console.log(`[SUCCESS] Password login (${roleCheck.userRole}):`, user.email);
    return res.json({
      message: "Login successful",
      token,
      role: roleCheck.userRole,
      user: { ...userData, role: roleCheck.userRole },
    });
  } catch (error) {
    console.error("[ERROR] Password login error:", error.message);
    return res.status(500).json({ error: "Server error", details: error.message });
  }
};

const sendOtp = async (req, res) => {
  try {
    const loginInput = resolveLoginInput(req.body);
    const { role } = req.body;

    if (!loginInput) {
      console.error("[ERROR] Send OTP: Email or phone is required");
      return res.status(400).json({ error: "Email or phone is required" });
    }

    const collection = mongoose.connection.collection("Users");
    const user = await findUser(collection, loginInput);

    if (!user) {
      console.error("[ERROR] Send OTP: User not found ->", loginInput.value);
      return res.status(404).json({ error: "User not found. Please register first." });
    }

    const roleCheck = checkRequestedRole(role, user);
    if (!roleCheck.ok) {
      console.error(
        `[ERROR] Send OTP role mismatch for ${loginInput.value}: DB role='${user.role || "missing (defaults to lead)"}', requested='${role}'`
      );
      return res.status(roleCheck.status).json({ error: roleCheck.error });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await collection.updateOne(
      { _id: user._id },
      { $set: { otp, otpExpiresAt } }
    );

    console.log(`[INFO] Sending login OTP to ${loginInput.value}`);
    if (loginInput.type === "email") {
      await sendEmailOtp(user.email, otp);
    } else {
      await sendSmsOtp(user.phone, otp);
    }

    console.log(`[SUCCESS] Login OTP sent to ${loginInput.value}`);
    return res.json({
      message: `OTP sent successfully to your ${loginInput.type}`,
      role: roleCheck.userRole,
    });
  } catch (error) {
    console.error("[ERROR] Failed to send login OTP:", error.message);
    return res.status(500).json({ error: "Failed to send OTP", details: error.message });
  }
};

const verifyOtpLogin = async (req, res) => {
  try {
    const loginInput = resolveLoginInput(req.body);
    const { otp, role } = req.body;

    if (!loginInput || !otp) {
      console.error("[ERROR] Verify OTP: Email/phone and OTP required");
      return res.status(400).json({ error: "Email or phone and OTP are required" });
    }

    const collection = mongoose.connection.collection("Users");
    const user = await findUser(collection, loginInput);

    if (!user) {
      console.error("[ERROR] Verify OTP: User not found ->", loginInput.value);
      return res.status(404).json({ error: "User not found. Please register first." });
    }

    const roleCheck = checkRequestedRole(role, user);
    if (!roleCheck.ok) {
      console.error(
        `[ERROR] Verify OTP role mismatch for ${loginInput.value}: DB role='${user.role || "missing (defaults to lead)"}', requested='${role}'`
      );
      return res.status(roleCheck.status).json({ error: roleCheck.error });
    }

    if (!user.otp || !user.otpExpiresAt) {
      console.error("[ERROR] No OTP requested for:", loginInput.value);
      return res.status(400).json({ error: "No OTP requested. Please request an OTP first." });
    }

    if (new Date() > new Date(user.otpExpiresAt)) {
      console.error("[ERROR] Login OTP expired for:", loginInput.value);
      return res.status(400).json({ error: "OTP expired. Please request a new one." });
    }

    if (user.otp !== otp.toString().trim()) {
      console.error("[ERROR] Invalid login OTP for:", loginInput.value);
      return res.status(401).json({ error: "Invalid OTP" });
    }

    await collection.updateOne(
      { _id: user._id },
      { $unset: { otp: "", otpExpiresAt: "" } }
    );

    const token = generateToken(user, roleCheck.userRole);
    const { password, otp: _, otpExpiresAt, ...userData } = user;

    console.log(`[SUCCESS] OTP login (${roleCheck.userRole}):`, user.email);
    return res.json({
      message: "OTP login successful",
      token,
      role: roleCheck.userRole,
      user: { ...userData, role: roleCheck.userRole },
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
