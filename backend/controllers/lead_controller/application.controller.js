const { mongoose } = require('../../config/db');
const { uploadFileToS3 } = require('../../config/aws');

const DOC_FIELDS = [
  'aadhaarCard',
  'tenthMarksheet',
  'twelfthMarksheet',
  'diplomaMarksheet',
  'graduationMarksheet',
  'entranceScorecard',
  'passport',
  'experienceCertificates'
];

const parseField = (value, fallback = {}) => {
  if (!value) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const generateApplicationNo = () => {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  return `VEC${year}${randomDigits}`;
};

// POST /api/application/save
const saveApplication = async (req, res) => {
  try {
    const rootPayload = req.body.data ? parseField(req.body.data, {}) : req.body;

    const personalDetails = parseField(rootPayload.personalDetails, null);
    const academics = parseField(rootPayload.academics, {});
    const preferences = parseField(rootPayload.preferences, {});
    const docs = parseField(rootPayload.docs, {});
    const isDraft = rootPayload.isDraft === true || rootPayload.isDraft === 'true';

    if (!personalDetails || !personalDetails.basicInfo) {
      return res.status(400).json({ error: 'personalDetails.basicInfo is required' });
    }

    const { firstName, email, mobile } = personalDetails.basicInfo;

    if (!firstName || !email || !mobile) {
      return res.status(400).json({
        error: 'Applicant firstName, email, and mobile are required'
      });
    }

    const isDeclarationAccepted =
      docs?.declaration?.accepted === true || docs?.declaration?.accepted === 'true';

    if (!isDraft && !isDeclarationAccepted) {
      return res.status(400).json({
        error: 'Please accept the declaration before submitting the application'
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const applicationsCollection = mongoose.connection.collection('Applications');
    const usersCollection = mongoose.connection.collection('Users');

    const registeredUser = await usersCollection.findOne({ email: cleanEmail });
    const existingApplication = await applicationsCollection.findOne({
      'personalDetails.basicInfo.email': cleanEmail
    });

    const previousFiles = existingApplication?.docs?.files || {};
    const incomingFiles = docs.files || {};
    const finalFiles = {};

    const s3Folder = `applications/${cleanEmail.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    for (const fieldName of DOC_FIELDS) {
      const uploadedFile = req.files?.[fieldName]?.[0];

      if (uploadedFile) {
        finalFiles[fieldName] = await uploadFileToS3(uploadedFile, s3Folder);
      } else if (typeof incomingFiles[fieldName] === 'string' && incomingFiles[fieldName].trim() !== '') {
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
        : { ...(addressData.permanent || {}) }
    };

    const normalizedPersonalDetails = {
      ...personalDetails,
      basicInfo: {
        ...personalDetails.basicInfo,
        firstName: firstName.trim(),
        lastName: (personalDetails.basicInfo.lastName || '').trim(),
        email: cleanEmail,
        mobile: mobile.toString().trim()
      },
      address: normalizedAddress
    };

    const normalizedDocs = {
      files: finalFiles,
      declaration: {
        applicantName: docs?.declaration?.applicantName || '',
        parentName: docs?.declaration?.parentName || '',
        date: docs?.declaration?.date || new Date().toISOString().split('T')[0],
        place: docs?.declaration?.place || '',
        accepted: isDeclarationAccepted
      }
    };

    const applicationNo = existingApplication?.applicationNo || generateApplicationNo();
    const status = isDraft ? 'Draft' : 'Submitted';
    const now = new Date();

    const applicationPayload = {
      applicationNo,
      userId: registeredUser ? registeredUser._id : null,
      status,
      personalDetails: normalizedPersonalDetails,
      academics,
      preferences,
      docs: normalizedDocs,
      updatedAt: now
    };

    if (existingApplication) {
      await applicationsCollection.updateOne(
        { _id: existingApplication._id },
        { $set: applicationPayload }
      );

      return res.status(200).json({
        message: isDraft ? 'Application draft updated' : 'Application submitted successfully',
        data: { _id: existingApplication._id, ...applicationPayload }
      });
    }

    applicationPayload.createdAt = now;
    const result = await applicationsCollection.insertOne(applicationPayload);

    return res.status(201).json({
      message: isDraft ? 'Application draft saved' : 'Application submitted successfully',
      data: { _id: result.insertedId, ...applicationPayload }
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to save application',
      details: error.message
    });
  }
};

// GET /api/application/get_by_email?email=arun@example.com
const getApplicationByEmail = async (req, res) => {
  try {
    const rawEmail = req.query.email || req.params.email || req.body?.email;

    if (!rawEmail) {
      return res.status(400).json({ error: 'Email query parameter is required' });
    }

    const cleanEmail = rawEmail.toString().toLowerCase().trim();
    const application = await mongoose.connection
      .collection('Applications')
      .findOne({ 'personalDetails.basicInfo.email': cleanEmail });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    return res.json(application);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch application',
      details: error.message
    });
  }
};

// GET /api/application/get_
const getAllApplications = async (req, res) => {
  try {
    const applications = await mongoose.connection
      .collection('Applications')
      .find({})
      .sort({ updatedAt: -1 })
      .toArray();

    return res.json(applications);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch applications',
      details: error.message
    });
  }
};

module.exports = {
  saveApplication,
  getApplicationByEmail,
  getAllApplications
};
