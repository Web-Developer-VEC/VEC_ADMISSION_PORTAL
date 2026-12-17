const bcrypt = require("bcryptjs");
const { mongoose } = require("../config/db");
const { sendEmailOtp } = require("../config/aws");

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
    const { name, email, phone, state, city, program, course, password } = req.body;

    if (!name || !email || !phone || !state || !city || !program || !course || !password) {
      console.error("[ERROR] Registration failed: Missing required fields");
      return res.status(400).json({
        error: "All fields are required: name, email, phone, state, city, program, course, password",
      });
    }

    const cleanEmail = email.toLowerCase().trim();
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
      createdAt: new Date(),
    };

    const result = await usersCollection.insertOne(newRegistration);
    await verificationCollection.deleteOne({ email: cleanEmail });

    const { password: _, ...userData } = newRegistration;

    console.log("[SUCCESS] New student registered:", cleanEmail);
    return res.status(201).json({
      message: "Registration saved to MongoDB",
      data: { _id: result.insertedId, ...userData },
    });
  } catch (error) {
    console.error("[ERROR] Registration error:", error.message);
    return res.status(500).json({ error: "Server error", details: error.message });
  }
};

const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await mongoose.connection
      .collection("Users")
      .find({}, { projection: { password: 0, otp: 0, otpExpiresAt: 0 } })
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
