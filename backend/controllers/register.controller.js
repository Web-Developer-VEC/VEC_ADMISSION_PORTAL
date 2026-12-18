const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { mongoose } = require("../config/db");
const { sendEmailOtp } = require("../config/aws");

const JWT_SECRET = process.env.JWT_SECRET || "vec_admission_secret_key";
const VALID_ROLES = ["lead", "admin", "superadmin"];

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, phone: user.phone, role: user.role },
    JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const sendEmailVerificationOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      console.error("[ERROR] Send email OTP: Email is required");
      return res.status(400).json({ error: "Email is required" });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      console.error("[ERROR] Invalid email format:", cleanEmail);
      return res.status(400).json({ error: "Invalid email format" });
    }

    const usersCollection = mongoose.connection.collection("Users");
    const existingUser = await usersCollection.findOne({ email: cleanEmail });
    if (existingUser) {
      console.error("[ERROR] Email already registered:", cleanEmail);
      return res.status(409).json({ error: "Email is already registered" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const verificationCollection = mongoose.connection.collection("EmailVerifications");
    await verificationCollection.updateOne(
      { email: cleanEmail },
      {
        $set: {
          email: cleanEmail,
          otp,
          otpExpiresAt,
          verified: false,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    console.log("[INFO] Sending verification OTP to:", cleanEmail);
    await sendEmailOtp(cleanEmail, otp);

    console.log("[SUCCESS] Verification OTP sent to:", cleanEmail);
    return res.json({ message: "Verification OTP sent to your email" });
  } catch (error) {
    console.error("[ERROR] Failed to send verification OTP:", error.message);
    return res.status(500).json({ error: "Failed to send verification OTP", details: error.message });
  }
};

const verifyEmailOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      console.error("[ERROR] Verify email OTP: Email and OTP are required");
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const verificationCollection = mongoose.connection.collection("EmailVerifications");
    const record = await verificationCollection.findOne({ email: cleanEmail });

    if (!record || !record.otp || !record.otpExpiresAt) {
      console.error("[ERROR] No OTP requested for:", cleanEmail);
      return res.status(400).json({ error: "No OTP requested for this email" });
    }

    if (new Date() > new Date(record.otpExpiresAt)) {
      console.error("[ERROR] OTP expired for:", cleanEmail);
      return res.status(400).json({ error: "OTP has expired. Please request a new one." });
    }

    if (record.otp !== otp.toString().trim()) {
      console.error("[ERROR] Invalid OTP entered for:", cleanEmail);
      return res.status(401).json({ error: "Invalid OTP" });
    }

    await verificationCollection.updateOne(
      { email: cleanEmail },
      {
        $set: { verified: true, verifiedAt: new Date() },
        $unset: { otp: "", otpExpiresAt: "" },
      }
    );

    console.log("[SUCCESS] Email verified:", cleanEmail);
    return res.json({ message: "Email verified successfully", verified: true });
  } catch (error) {
    console.error("[ERROR] Email OTP verification failed:", error.message);
    return res.status(500).json({ error: "OTP verification failed", details: error.message });
  }
};

const createRegistration = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      state,
      city,
      program,
      course,
      password,
      role = "lead",
      adminSecret,
    } = req.body;

    const normalizedRole = role.toString().toLowerCase().trim();
    if (!VALID_ROLES.includes(normalizedRole)) {
      console.error("[ERROR] Registration failed: Invalid role ->", role);
      return res.status(400).json({ error: "Invalid role. Allowed roles: lead, admin, superadmin" });
    }

    const isAdminRole = normalizedRole === "admin" || normalizedRole === "superadmin";

    if (
      isAdminRole &&
      process.env.ADMIN_SECRET &&
      adminSecret !== process.env.ADMIN_SECRET
    ) {
      console.error(`[ERROR] ${normalizedRole} registration failed: Invalid admin secret`);
      return res.status(403).json({ error: "Invalid admin secret key" });
    }

    if (isAdminRole) {
      if (!name || !email || !phone || !password) {
        console.error(`[ERROR] ${normalizedRole} registration failed: Missing required fields`);
        return res.status(400).json({
          error: `${normalizedRole} registration requires: name, email, phone, password`,
        });
      }
    } else if (!name || !email || !phone || !state || !city || !program || !course || !password) {
      console.error("[ERROR] Lead registration failed: Missing required fields");
      return res.status(400).json({
        error: "All fields are required: name, email, phone, state, city, program, course, password",
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const usersCollection = mongoose.connection.collection("Users");

    const existing = await usersCollection.findOne({ email: cleanEmail });
    if (existing) {
      console.error("[ERROR] Email already registered:", cleanEmail);
      return res.status(409).json({ error: "Email is already registered" });
    }

    const verificationCollection = mongoose.connection.collection("EmailVerifications");
    const verifiedRecord = await verificationCollection.findOne({
      email: cleanEmail,
      verified: true,
    });

    if (!verifiedRecord) {
      console.error("[ERROR] Unverified email attempted registration:", cleanEmail);
      return res.status(403).json({
        error: "Email is not verified. Please verify your email with OTP first.",
      });
    }

    const hashedPassword = await bcrypt.hash(password.toString(), 10);

    const newRegistration = {
      name: name.toString().trim(),
      email: cleanEmail,
      phone: phone.toString().trim(),
      role: normalizedRole,
      state: state ? state.toString().trim() : "",
      city: city ? city.toString().trim() : "",
      program: program ? program.toString().trim() : "",
      course: course ? course.toString().trim() : "",
      password: hashedPassword,
      isEmailVerified: true,
      createdAt: new Date(),
    };

    const result = await usersCollection.insertOne(newRegistration);
    await verificationCollection.deleteOne({ email: cleanEmail });

    const { password: _, ...userData } = newRegistration;
    const createdUser = { _id: result.insertedId, ...userData };
    const token = generateToken(createdUser);

    console.log(`[SUCCESS] New ${normalizedRole} registered:`, cleanEmail);
    return res.status(201).json({
      message: "Registration saved to MongoDB",
      token,
      role: normalizedRole,
      data: createdUser,
    });
  } catch (error) {
    console.error("[ERROR] Registration error:", error.message);
    return res.status(500).json({ error: "Server error", details: error.message });
  }
};

const getAllRegistrations = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) {
      const normalizedRole = req.query.role.toString().toLowerCase().trim();
      if (!VALID_ROLES.includes(normalizedRole)) {
        return res.status(400).json({ error: "Invalid role filter. Allowed: lead, admin, superadmin" });
      }
      filter.role = normalizedRole;
    }

    const registrations = await mongoose.connection
      .collection("Users")
      .find(filter, { projection: { password: 0, otp: 0, otpExpiresAt: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    console.log(`[SUCCESS] Fetched ${registrations.length} registrations`);
    return res.json(registrations);
  } catch (error) {
    console.error("[ERROR] Failed to fetch registrations:", error.message);
    return res.status(500).json({ error: "Failed to fetch registrations", details: error.message });
  }
};

module.exports = {
  sendEmailVerificationOtp,
  verifyEmailOtp,
  createRegistration,
  getAllRegistrations,
};
