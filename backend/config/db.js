const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
    const dbName = process.env.DB_NAME || "AdmissionDB";

    await mongoose.connect(uri, { dbName });
    console.log(`[SUCCESS] Connected to MongoDB (${mongoose.connection.name})`);
  } catch (error) {
    console.error("[ERROR] MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = { connectDB, mongoose };
