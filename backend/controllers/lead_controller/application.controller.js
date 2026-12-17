const { mongoose } = require("../../config/db");
const { uploadFileToS3 } = require("../../config/aws");

const DOC_FIELDS = [
  "aadhaarCard",
  "tenthMarksheet",
  "twelfthMarksheet",
  "diplomaMarksheet",
  "graduationMarksheet",
  "entranceScorecard",
  "passport",
  "experienceCertificates",
];

let isApplicationIndexReady = false;

const parseField = (value, fallback = {}) => {
  if (!value) return fallback;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

// Atomically increments a yearly sequence in MongoDB and enforces a unique index
const generateUniqueApplicationNo = async () => {
  const db = mongoose.connection;

  if (!isApplicationIndexReady) {
    await db
      .collection("Applications")
      .createIndex({ applicationNo: 1 }, { unique: true, sparse: true });
    isApplicationIndexReady = true;
  }

  const year = new Date().getFullYear();
  const counterId = `applicationNo_${year}`;

  const result = await db.collection("Counters").findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );

  const seq = result?.value?.seq ?? result?.seq ?? 1;
  return `VEC${year}${String(seq).padStart(5, "0")}`;
};

const saveApplication = async (req, res) => {
  try {
    const rootPayload = req.body.data ? parseField(req.body.data, {}) : req.body;

    const personalDetails = parseField(rootPayload.personalDetails, null);
    const academics = parseField(rootPayload.academics, {});
    const preferences = parseField(rootPayload.preferences, {});
    const docs = parseField(rootPayload.docs, {});
    const isDraft = rootPayload.isDraft === true || rootPayload.isDraft === "true";

    if (!personalDetails || !personalDetails.basicInfo) {
      console.error("[ERROR] Application save: Missing personalDetails.basicInfo");
      return res.status(400).json({ error: "personalDetails.basicInfo is required" });
    }

    const { firstName, email, mobile } = personalDetails.basicInfo;

    if (!firstName || !email || !mobile) {
      console.error("[ERROR] Application save: Missing firstName, email, or mobile");
      return res.status(400).json({
        error: "Applicant firstName, email, and mobile are required",
      });
    }

    const isDeclarationAccepted =
      docs?.declaration?.accepted === true || docs?.declaration?.accepted === "true";

    if (!isDraft && !isDeclarationAccepted) {
      console.error("[ERROR] Application save: Declaration not accepted for", email);
      return res.status(400).json({
        error: "Please accept the declaration before submitting the application",
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const status = isDraft ? "In Progress" : "Completed";
    console.log(`[INFO] Saving application (${status}) for:`, cleanEmail);

    const applicationsCollection = mongoose.connection.collection("Applications");
    const usersCollection = mongoose.connection.collection("Users");

    const registeredUser = await usersCollection.findOne({ email: cleanEmail });
    const existingApplication = await applicationsCollection.findOne({
      "personalDetails.basicInfo.email": cleanEmail,
    });

    const previousFiles = existingApplication?.docs?.files || {};
    const incomingFiles = docs.files || {};
    const finalFiles = {};

    const s3Folder = `applications/${cleanEmail.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

    for (const fieldName of DOC_FIELDS) {
      const uploadedFile = req.files?.[fieldName]?.[0];

      if (uploadedFile) {
        finalFiles[fieldName] = await uploadFileToS3(uploadedFile, s3Folder);
      } else if (typeof incomingFiles[fieldName] === "string" && incomingFiles[fieldName].trim() !== "") {
        finalFiles[fieldName] = incomingFiles[fieldName].trim();
      } else if (previousFiles[fieldName]) {
        finalFiles[fieldName] = previousFiles[fieldName];
      } else {
        finalFiles[fieldName] = null;
      }
    }

    const addressData = personalDetails.address || {};
    const normalizedAddress = {
      ...addressData,
      permanent: addressData.sameAddress
        ? { ...(addressData.correspondence || {}) }
        : { ...(addressData.permanent || {}) },
    };

    const normalizedPersonalDetails = {
      ...personalDetails,
      basicInfo: {
        ...personalDetails.basicInfo,
        firstName: firstName.trim(),
        lastName: (personalDetails.basicInfo.lastName || "").trim(),
        email: cleanEmail,
        mobile: mobile.toString().trim(),
      },
      address: normalizedAddress,
    };

    const normalizedDocs = {
      files: finalFiles,
      declaration: {
        applicantName: docs?.declaration?.applicantName || "",
        parentName: docs?.declaration?.parentName || "",
        date: docs?.declaration?.date || new Date().toISOString().split("T")[0],
        place: docs?.declaration?.place || "",
        accepted: isDeclarationAccepted,
      },
    };

    const applicationNo = existingApplication?.applicationNo
      ? existingApplication.applicationNo
      : await generateUniqueApplicationNo();

    const now = new Date();

    const applicationPayload = {
      applicationNo,
      userId: registeredUser ? registeredUser._id : null,
      status,
      submittedAt: isDraft
        ? existingApplication?.submittedAt || null
        : existingApplication?.submittedAt || now,
      personalDetails: normalizedPersonalDetails,
      academics,
      preferences,
      docs: normalizedDocs,
      updatedAt: now,
    };

    if (existingApplication) {
      await applicationsCollection.updateOne(
        { _id: existingApplication._id },
        { $set: applicationPayload }
      );

      console.log(`[SUCCESS] Application ${applicationNo} (${status}) updated for:`, cleanEmail);
      return res.status(200).json({
        message: isDraft ? "Application saved (In Progress)" : "Application completed successfully",
        data: { _id: existingApplication._id, ...applicationPayload },
      });
    }

    applicationPayload.createdAt = now;
    const result = await applicationsCollection.insertOne(applicationPayload);

    console.log(`[SUCCESS] Application ${applicationNo} (${status}) created for:`, cleanEmail);
    return res.status(201).json({
      message: isDraft ? "Application saved (In Progress)" : "Application completed successfully",
      data: { _id: result.insertedId, ...applicationPayload },
    });
  } catch (error) {
    console.error("[ERROR] Failed to save application:", error.message);
    return res.status(500).json({
      error: "Failed to save application",
      details: error.message,
    });
  }
};

const getApplicationByEmail = async (req, res) => {
  try {
    const rawEmail = req.query.email || req.params.email || req.body?.email;

    if (!rawEmail) {
      console.error("[ERROR] Get application: Email parameter is required");
      return res.status(400).json({ error: "Email query parameter is required" });
    }

    const cleanEmail = rawEmail.toString().toLowerCase().trim();
    const application = await mongoose.connection
      .collection("Applications")
      .findOne({ "personalDetails.basicInfo.email": cleanEmail });

    if (!application) {
      console.error("[ERROR] Application not found for:", cleanEmail);
      return res.status(404).json({ error: "Application not found" });
    }

    console.log(`[SUCCESS] Fetched application ${application.applicationNo} for:`, cleanEmail);
    return res.json(application);
  } catch (error) {
    console.error("[ERROR] Failed to fetch application:", error.message);
    return res.status(500).json({
      error: "Failed to fetch application",
      details: error.message,
    });
  }
};

const getAllApplications = async (req, res) => {
  try {
    const applications = await mongoose.connection
      .collection("Applications")
      .find({})
      .sort({ updatedAt: -1 })
      .toArray();

    console.log(`[SUCCESS] Fetched ${applications.length} applications`);
    return res.json(applications);
  } catch (error) {
    console.error("[ERROR] Failed to fetch applications:", error.message);
    return res.status(500).json({
      error: "Failed to fetch applications",
      details: error.message,
    });
  }
};

const getApplicationStatus = async (req, res) => {
  try {
    const rawEmail = req.query.email || req.params.email || req.body?.email;

    if (!rawEmail) {
      console.error("[ERROR] Get application status: Email parameter is required");
      return res.status(400).json({ error: "Email query parameter is required" });
    }

    const cleanEmail = rawEmail.toString().toLowerCase().trim();
    const application = await mongoose.connection
      .collection("Applications")
      .findOne(
        { "personalDetails.basicInfo.email": cleanEmail },
        {
          projection: {
            applicationNo: 1,
            status: 1,
            submittedAt: 1,
            updatedAt: 1,
            createdAt: 1,
          },
        }
      );

    if (!application) {
      console.error("[ERROR] Application not found for:", cleanEmail);
      return res.status(404).json({ error: "Application not found" });
    }

    const isCompleted =
      application.status === "Completed" || application.status === "Submitted";

    const normalizedStatus = isCompleted ? "Completed" : "In Progress";
    const submittedDate = isCompleted
      ? application.submittedAt || application.updatedAt || application.createdAt
      : null;

    console.log(
      `[SUCCESS] Fetched status (${normalizedStatus}) for ${application.applicationNo}:`,
      cleanEmail
    );

    return res.json({
      applicationNo: application.applicationNo,
      status: normalizedStatus,
      submittedDate,
    });
  } catch (error) {
    console.error("[ERROR] Failed to fetch application status:", error.message);
    return res.status(500).json({
      error: "Failed to fetch application status",
      details: error.message,
    });
  }
};

module.exports = {
  saveApplication,
  getApplicationByEmail,
  getAllApplications,
  getApplicationStatus,
};
