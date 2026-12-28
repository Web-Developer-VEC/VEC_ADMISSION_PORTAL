const { mongoose } = require("../../config/db");
const { uploadFileToS3 } = require("../../config/aws");
const { generateApplicationPdf } = require("../../services/applicationPdf.service");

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

const ALLOWED_ROOT_FIELDS = new Set([
  "_id",
  "applicationNo",
  "userId",
  "status",
  "submittedAt",
  "personalDetails",
  "academics",
  "preferences",
  "docs",
  "notes",
  "statusUpdatedBy",
  "createdAt",
  "updatedAt",
]);

const FIELD_ALIASES = {
  firstName: "personalDetails.basicInfo.firstName",
  lastName: "personalDetails.basicInfo.lastName",
  email: "personalDetails.basicInfo.email",
  mobile: "personalDetails.basicInfo.mobile",
  basicInfo: "personalDetails.basicInfo",
  address: "personalDetails.address",
  files: "docs.files",
  declaration: "docs.declaration",
};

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

const normalizeStatus = (rawStatus) => {
  if (!rawStatus) return null;
  const cleaned = rawStatus.toString().toLowerCase().trim().replace(/[-_\s]+/g, " ");
  if (cleaned === "in progress") return "In Progress";
  if (cleaned === "completed") return "Completed";
  return null;
};

const buildApplicationFilter = ({ id, applicationNo, email }) => {
  if (applicationNo) {
    return { applicationNo: applicationNo.toString().trim().toUpperCase() };
  }
  if (id) {
    const cleanId = id.toString().trim();
    if (/^[a-fA-F0-9]{24}$/.test(cleanId)) {
      return { _id: new mongoose.Types.ObjectId(cleanId) };
    }
    return { applicationNo: cleanId.toUpperCase() };
  }
  if (email) {
    return { "personalDetails.basicInfo.email": email.toString().toLowerCase().trim() };
  }
  return null;
};

const buildProjection = (rawFields) => {
  if (!rawFields) return null;

  let fieldList = [];

  if (Array.isArray(rawFields)) {
    fieldList = rawFields;
  } else if (typeof rawFields === "string") {
    fieldList = rawFields.split(",");
  } else if (typeof rawFields === "object") {
    fieldList = Object.entries(rawFields)
      .filter(([, include]) => include === true || include === 1 || include === "1" || include === "true")
      .map(([key]) => key);
  }

  const normalized = [];
  for (const item of fieldList) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;

    const mapped = FIELD_ALIASES[trimmed] || trimmed;
    const root = mapped.split(".")[0];
    if (ALLOWED_ROOT_FIELDS.has(root)) {
      normalized.push(mapped);
    }
  }

  const uniqueFields = [...new Set(normalized)];
  if (uniqueFields.length === 0) return null;

  const deduped = uniqueFields.filter(
    (field) => !uniqueFields.some((other) => other !== field && field.startsWith(`${other}.`))
  );

  const projection = { _id: 0 };
  for (const field of deduped) {
    projection[field] = 1;
  }

  return projection;
};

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
        data: {
          _id: existingApplication._id,
          ...applicationPayload,
          notes: existingApplication.notes || [],
        },
      });
    }

    applicationPayload.notes = [];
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
    const rawEmail =
      req.body?.email ||
      req.body?.gmail ||
      req.query.email ||
      req.query.gmail ||
      req.params.email;

    if (!rawEmail) {
      console.error("[ERROR] Get application: Email is required");
      return res.status(400).json({ error: "Email is required" });
    }

    const projection = buildProjection(req.body?.fields || req.query.fields);
    if (!projection) {
      console.error("[ERROR] Get application: Requested fields are required");
      return res.status(400).json({
        error: "Specify at least one valid field in 'fields' to retrieve data",
      });
    }

    const queryProjection = { ...projection };
    const hasNotesProjection = Object.keys(queryProjection).some(
      (key) => key === "notes" || key.startsWith("notes.")
    );
    if (!hasNotesProjection) {
      queryProjection.notes = 1;
    }

    const cleanEmail = rawEmail.toString().toLowerCase().trim();
    const [application, calender] = await Promise.all([
      mongoose.connection
        .collection("Applications")
        .findOne(
          { "personalDetails.basicInfo.email": cleanEmail },
          { projection: queryProjection }
        ),
      mongoose.connection
        .collection("CalenderEvents")
        .find({ email: cleanEmail })
        .sort({ date: 1, time: 1 })
        .toArray(),
    ]);

    if (!application) {
      console.error("[ERROR] Application not found for:", cleanEmail);
      return res.status(404).json({ error: "Application not found" });
    }

    console.log("[SUCCESS] Fetched requested application fields, notes, and calender for:", cleanEmail);
    return res.json({
      ...application,
      notes: application.notes || [],
      calender,
    });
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
    const projection = buildProjection(req.body?.fields || req.query.fields);
    if (!projection) {
      console.error("[ERROR] Get all applications: Requested fields are required");
      return res.status(400).json({
        error: "Specify at least one valid field in 'fields' to retrieve data",
      });
    }

    const filter = {};
    const status = req.body?.status || req.query.status;
    if (status) {
      filter.status = normalizeStatus(status) || status.toString().trim();
    }

    const emailRequested = Boolean(
      projection.personalDetails ||
        projection["personalDetails.basicInfo"] ||
        projection["personalDetails.basicInfo.email"]
    );

    const queryProjection = { ...projection };
    if (!emailRequested) {
      queryProjection["personalDetails.basicInfo.email"] = 1;
    }

    const hasNotesProjection = Object.keys(queryProjection).some(
      (key) => key === "notes" || key.startsWith("notes.")
    );
    if (!hasNotesProjection) {
      queryProjection.notes = 1;
    }

    const applications = await mongoose.connection
      .collection("Applications")
      .find(filter, { projection: queryProjection })
      .sort({ updatedAt: -1 })
      .toArray();

    const emails = [
      ...new Set(
        applications
          .map((app) => app.personalDetails?.basicInfo?.email)
          .filter(Boolean)
      ),
    ];

    const calenderMap = {};
    if (emails.length > 0) {
      const allEvents = await mongoose.connection
        .collection("CalenderEvents")
        .find({ email: { $in: emails } })
        .sort({ date: 1, time: 1 })
        .toArray();

      for (const event of allEvents) {
        if (!calenderMap[event.email]) {
          calenderMap[event.email] = [];
        }
        calenderMap[event.email].push(event);
      }
    }

    const enrichedApplications = applications.map((app) => {
      const leadEmail = app.personalDetails?.basicInfo?.email;
      const result = {
        ...app,
        notes: app.notes || [],
        calender: calenderMap[leadEmail] || [],
      };

      if (!emailRequested && result.personalDetails?.basicInfo) {
        delete result.personalDetails.basicInfo.email;
        if (Object.keys(result.personalDetails.basicInfo).length === 0) {
          delete result.personalDetails.basicInfo;
        }
        if (Object.keys(result.personalDetails).length === 0) {
          delete result.personalDetails;
        }
      }

      return result;
    });

    console.log(
      `[SUCCESS] Fetched ${enrichedApplications.length} applications with notes and lead calenders`
    );
    return res.json(enrichedApplications);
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

const updateApplicationStatus = async (req, res) => {
  try {
    const nextStatus = normalizeStatus(req.body?.status);

    if (!nextStatus) {
      console.error("[ERROR] Update status: Invalid status value ->", req.body?.status);
      return res.status(400).json({
        error: "Invalid status. Allowed values: In Progress, Completed",
      });
    }

    const filter = buildApplicationFilter({
      id: req.params.id || req.body?.id,
      applicationNo: req.body?.applicationNo,
      email: req.body?.email || req.body?.gmail,
    });

    if (!filter) {
      console.error("[ERROR] Update status: Missing applicationNo, id, or email");
      return res.status(400).json({
        error: "Provide applicationNo, id, or email to identify the application",
      });
    }

    const applicationsCollection = mongoose.connection.collection("Applications");
    const existingApplication = await applicationsCollection.findOne(filter);

    if (!existingApplication) {
      console.error("[ERROR] Update status: Application not found");
      return res.status(404).json({ error: "Application not found" });
    }

    const now = new Date();
    const submittedAt =
      nextStatus === "Completed"
        ? existingApplication.submittedAt || now
        : null;

    const statusUpdatedBy = {
      email: req.user?.email || "",
      role: req.user?.role || "",
    };

    await applicationsCollection.updateOne(
      { _id: existingApplication._id },
      {
        $set: {
          status: nextStatus,
          submittedAt,
          statusUpdatedBy,
          updatedAt: now,
        },
      }
    );

    console.log(
      `[SUCCESS] Application ${existingApplication.applicationNo} status updated to ${nextStatus} by ${statusUpdatedBy.role} (${statusUpdatedBy.email})`
    );

    return res.json({
      message: `Application status updated to ${nextStatus}`,
      data: {
        applicationNo: existingApplication.applicationNo,
        status: nextStatus,
        submittedDate: submittedAt,
        statusUpdatedBy,
        updatedAt: now,
      },
    });
  } catch (error) {
    console.error("[ERROR] Failed to update application status:", error.message);
    return res.status(500).json({
      error: "Failed to update application status",
      details: error.message,
    });
  }
};

const downloadApplicationPdf = async (req, res) => {
  try {
    const filter = buildApplicationFilter({
      id: req.params.id || req.query.id || req.body?.id,
      applicationNo: req.query.applicationNo || req.body?.applicationNo,
      email:
        req.query.email ||
        req.query.gmail ||
        req.body?.email ||
        req.body?.gmail ||
        req.user?.email,
    });

    if (!filter) {
      console.error("[ERROR] Download application PDF: Missing id, applicationNo, or email");
      return res.status(400).json({
        error: "Provide applicationNo, id, or email to download the application form",
      });
    }

    const application = await mongoose.connection
      .collection("Applications")
      .findOne(filter);

    if (!application) {
      console.error("[ERROR] Download application PDF: Application not found ->", filter);
      return res.status(404).json({ error: "Application not found" });
    }

    const pdfBuffer = await generateApplicationPdf(application);
    const rawAppNo = application.applicationNo || application._id?.toString() || "application";
    const safeFileName = `Application_${rawAppNo.toString().replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;
    const isInline =
      req.query.inline === "true" ||
      req.query.inline === "1" ||
      req.query.mode === "preview";
    const disposition = isInline ? "inline" : "attachment";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="${safeFileName}"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    console.log(
      `[SUCCESS] Generated PDF (${pdfBuffer.length} bytes) for ${application.applicationNo || application._id}`
    );
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("[ERROR] Failed to generate application PDF:", error.message);
    return res.status(500).json({
      error: "Failed to generate application PDF",
      details: error.message,
    });
  }
};

module.exports = {
  saveApplication,
  getApplicationByEmail,
  getAllApplications,
  getApplicationStatus,
  updateApplicationStatus,
  downloadApplicationPdf,
};
