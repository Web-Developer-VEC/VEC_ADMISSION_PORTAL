const bcrypt = require("bcryptjs");
const { mongoose } = require("../config/db");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createAdmin = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      state = "",
      city = "",
      program = "",
      course = "",
    } = req.body || {};

    if (!name || !email || !phone || !password) {
      console.error("[ERROR] Create admin: Missing required fields");
      return res.status(400).json({
        error: "Required fields: name, email, phone, password",
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (password.toString().length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters long",
      });
    }

    // Explicitly disallow elevating role via request body.
    if (req.body?.role && req.body.role.toString().toLowerCase().trim() !== "admin") {
      return res.status(403).json({
        error: "Superadmin can only create accounts with role 'admin'",
      });
    }

    const usersCollection = mongoose.connection.collection("Users");
    const existing = await usersCollection.findOne({ email: cleanEmail });
    if (existing) {
      console.error("[ERROR] Create admin: Email already registered ->", cleanEmail);
      return res.status(409).json({ error: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password.toString(), 12);
    const now = new Date();

    const newAdmin = {
      name: name.toString().trim(),
      email: cleanEmail,
      phone: phone.toString().trim(),
      role: "admin",
      state: state.toString().trim(),
      city: city.toString().trim(),
      program: program.toString().trim(),
      course: course.toString().trim(),
      password: hashedPassword,
      isEmailVerified: true,
      isActive: true,
      createdBy: {
        id: req.user?.id || null,
        email: req.user?.email || "",
        role: req.user?.role || "",
      },
      createdAt: now,
      updatedAt: now,
    };

    const result = await usersCollection.insertOne(newAdmin);
    const { password: _, ...safeAdmin } = newAdmin;

    console.log(
      `[SUCCESS] Admin ${cleanEmail} created by superadmin (${req.user?.email || "unknown"})`
    );

    return res.status(201).json({
      message: "Admin account created successfully",
      data: { _id: result.insertedId, ...safeAdmin },
    });
  } catch (error) {
    console.error("[ERROR] Failed to create admin:", error.message);
    return res.status(500).json({ error: "Failed to create admin", details: error.message });
  }
};

const getAllAdmins = async (req, res) => {
  try {
    const admins = await mongoose.connection
      .collection("Users")
      .find(
        { role: "admin" },
        { projection: { password: 0, otp: 0, otpExpiresAt: 0 } }
      )
      .sort({ createdAt: -1 })
      .toArray();

    console.log(`[SUCCESS] Fetched ${admins.length} admin accounts`);
    return res.json(admins);
  } catch (error) {
    console.error("[ERROR] Failed to fetch admins:", error.message);
    return res.status(500).json({ error: "Failed to fetch admins", details: error.message });
  }
};

const deleteAdmin = async (req, res) => {
  try {
    const id = (req.params.id || "").toString().trim();
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({ error: "Valid admin ObjectId is required" });
    }

    const result = await mongoose.connection
      .collection("Users")
      .deleteOne({ _id: new mongoose.Types.ObjectId(id), role: "admin" });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Admin account not found" });
    }

    console.log(
      `[SUCCESS] Admin ${id} deleted by superadmin (${req.user?.email || "unknown"})`
    );
    return res.json({ message: "Admin account deleted successfully" });
  } catch (error) {
    console.error("[ERROR] Failed to delete admin:", error.message);
    return res.status(500).json({ error: "Failed to delete admin", details: error.message });
  }
};

module.exports = {
  createAdmin,
  getAllAdmins,
  deleteAdmin,
};
