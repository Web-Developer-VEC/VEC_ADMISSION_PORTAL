const bcrypt = require("bcryptjs");
const XLSX = require("xlsx");
const { mongoose } = require("../../config/db");

const ALLOWED_EXTENSIONS = [".csv", ".xlsx", ".xls"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeRow = (row) => {
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    const cleanKey = key.toString().toLowerCase().replace(/[\s_-]+/g, "");
    normalized[cleanKey] = value !== undefined && value !== null ? value.toString().trim() : "";
  }
  return normalized;
};

const uploadStudents = async (req, res) => {
  try {
    if (!req.file) {
      console.error("[ERROR] Student upload: No file uploaded");
      return res.status(400).json({ error: "Please upload a CSV or Excel file" });
    }

    const originalName = (req.file.originalname || "").toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => originalName.endsWith(ext));

    if (!hasValidExt) {
      console.error("[ERROR] Student upload: Invalid file type ->", originalName);
      return res.status(400).json({
        error: "Invalid file format. Only .csv, .xlsx, and .xls files are allowed",
      });
    }

    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
      return res.status(400).json({ error: "Uploaded file has no sheets" });
    }

    const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
      defval: "",
    });

    if (rawRows.length === 0) {
      return res.status(400).json({ error: "Uploaded file is empty" });
    }

    const skipped = [];
    const candidates = [];
    const seenEmails = new Set();

    for (let i = 0; i < rawRows.length; i++) {
      const rowNumber = i + 2;
      const r = normalizeRow(rawRows[i]);

      const name = r.name || r.fullname || r.studentname || "";
      const email = (r.email || r.emailaddress || r.gmail || "").toLowerCase();
      const phone = r.phone || r.mobile || r.mobilenumber || r.phonenumber || "";
      const state = r.state || "";
      const city = r.city || "";
      const program = r.program || "";
      const course = r.course || "";
      const countryCode = r.countrycode || "+91";
      const alternateMobile = r.alternatemobile || r.alternatephone || "";
      const password = r.password || "";

      const missingFields = [];
      if (!name) missingFields.push("name");
      if (!email) missingFields.push("email");
      if (!phone) missingFields.push("phone");
      if (!state) missingFields.push("state");
      if (!city) missingFields.push("city");
      if (!program) missingFields.push("program");
      if (!course) missingFields.push("course");

      if (missingFields.length > 0) {
        skipped.push({
          row: rowNumber,
          email: email || null,
          reason: `Missing required fields: ${missingFields.join(", ")}`,
        });
        continue;
      }

      if (!EMAIL_REGEX.test(email)) {
        skipped.push({
          row: rowNumber,
          email,
          reason: "Invalid email format",
        });
        continue;
      }

      if (seenEmails.has(email)) {
        skipped.push({
          row: rowNumber,
          email,
          reason: "Duplicate email in uploaded file",
        });
        continue;
      }

      seenEmails.add(email);
      candidates.push({
        rowNumber,
        name,
        email,
        countryCode,
        phone,
        alternateMobile,
        state,
        city,
        program,
        course,
        password,
      });
    }

    const usersCollection = mongoose.connection.collection("Users");
    const candidateEmails = candidates.map((c) => c.email);

    const existingUsers =
      candidateEmails.length > 0
        ? await usersCollection
            .find({ email: { $in: candidateEmails } }, { projection: { email: 1 } })
            .toArray()
        : [];

    const existingEmailSet = new Set(existingUsers.map((u) => u.email.toLowerCase()));
    const validDocs = [];
    const now = new Date();

    for (const item of candidates) {
      if (existingEmailSet.has(item.email)) {
        skipped.push({
          row: item.rowNumber,
          email: item.email,
          reason: "Email already exists in database",
        });
        continue;
      }

      const hashedPassword = item.password
        ? await bcrypt.hash(item.password, 10)
        : null;

      validDocs.push({
        name: item.name,
        email: item.email,
        countryCode: item.countryCode,
        phone: item.phone,
        alternateMobile: item.alternateMobile,
        role: "lead",
        state: item.state,
        city: item.city,
        program: item.program,
        course: item.course,
        password: hashedPassword,
        isVerified: false,
        isEmailVerified: false,
        createdAt: now,
      });
    }

    let uploadedCount = 0;
    if (validDocs.length > 0) {
      const insertResult = await usersCollection.insertMany(validDocs, { ordered: false });
      uploadedCount = insertResult.insertedCount;
    }

    console.log(
      `[SUCCESS] Student bulk upload: ${uploadedCount} uploaded, ${skipped.length} skipped`
    );

    return res.status(201).json({
      message: "Student upload processed",
      totalRows: rawRows.length,
      uploadedCount,
      skippedCount: skipped.length,
      skipped,
    });
  } catch (error) {
    console.error("[ERROR] Student upload failed:", error.message);
    return res.status(500).json({
      error: "Failed to process student upload",
      details: error.message,
    });
  }
};

module.exports = {
  uploadStudents,
};
