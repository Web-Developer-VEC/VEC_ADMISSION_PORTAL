const path = require("path");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { connectDB, mongoose } = require("../config/db");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const seedSuperAdmin = async () => {
  const name = (process.env.SUPERADMIN_NAME || "Super Admin").trim();
  const email = (process.env.SUPERADMIN_EMAIL || "").toLowerCase().trim();
  const phone = (process.env.SUPERADMIN_PHONE || "").trim();
  const password = process.env.SUPERADMIN_PASSWORD || "";

  const missing = [];
  if (!email) missing.push("SUPERADMIN_EMAIL");
  if (!phone) missing.push("SUPERADMIN_PHONE");
  if (!password) missing.push("SUPERADMIN_PASSWORD");

  if (missing.length > 0) {
    console.error(
      `[ERROR] Missing required environment variable(s): ${missing.join(", ")}`
    );
    process.exit(1);
  }

  if (!EMAIL_REGEX.test(email)) {
    console.error("[ERROR] SUPERADMIN_EMAIL is not a valid email address");
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("[ERROR] SUPERADMIN_PASSWORD must be at least 8 characters long");
    process.exit(1);
  }

  await connectDB();

  try {
    const usersCollection = mongoose.connection.collection("Users");

    const existingSuperAdmin = await usersCollection.findOne({ role: "superadmin" });
    if (existingSuperAdmin) {
      console.log(
        `[INFO] Superadmin already exists (${existingSuperAdmin.email}). Skipping seed.`
      );
      return;
    }

    const existingEmail = await usersCollection.findOne({ email });
    if (existingEmail) {
      console.error(
        `[ERROR] Email ${email} is already registered with role "${existingEmail.role}". Use a different SUPERADMIN_EMAIL.`
      );
      process.exitCode = 1;
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const now = new Date();

    const superAdminDoc = {
      name,
      email,
      phone,
      role: "superadmin",
      state: "",
      city: "",
      program: "",
      course: "",
      password: hashedPassword,
      isEmailVerified: true,
      isActive: true,
      seeded: true,
      createdAt: now,
      updatedAt: now,
    };

    const result = await usersCollection.insertOne(superAdminDoc);
    console.log(
      `[SUCCESS] Superadmin seeded successfully (${email}, _id: ${result.insertedId})`
    );
  } finally {
    await mongoose.disconnect();
  }
};

seedSuperAdmin().catch((error) => {
  console.error("[ERROR] Superadmin seed failed:", error.message);
  process.exit(1);
});
