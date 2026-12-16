const { mongoose } = require('../../config/db');

// Helper to generate a unique application number (e.g., VEC202648291)
const generateApplicationNo = () => {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  return `VEC${year}${randomDigits}`;
};

// POST /api/application/save — Save or update admission application
const saveApplication = async (req, res) => {
  try {
    const { personalDetails, academics, preferences, docs, isDraft = false } = req.body;

    if (!personalDetails || !personalDetails.basicInfo) {
      return res.status(400).json({ error: 'personalDetails.basicInfo is required' });
    }

    const { firstName, email, mobile } = personalDetails.basicInfo;

    if (!firstName || !email || !mobile) {
      return res.status(400).json({
        error: 'Applicant firstName, email, and mobile are required'
      });
    }

    // Require declaration acceptance for final submission
    if (!isDraft && !docs?.declaration?.accepted) {
      return res.status(400).json({
        error: 'Please accept the declaration before submitting the application'
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const applicationsCollection = mongoose.connection.collection('Applications');
    const usersCollection = mongoose.connection.collection('Users');

    // Link registered user record if available
    const registeredUser = await usersCollection.findOne({ email: cleanEmail });

    // Mirror correspondence address to permanent address when sameAddress is true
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

    const existingApplication = await applicationsCollection.findOne({
      'personalDetails.basicInfo.email': cleanEmail
    });

    const applicationNo = existingApplication?.applicationNo || generateApplicationNo();
    const status = isDraft ? 'Draft' : 'Submitted';
    const now = new Date();

    const applicationPayload = {
      applicationNo,
      userId: registeredUser ? registeredUser._id : null,
      status,
      personalDetails: normalizedPersonalDetails,
      academics: academics || {},
      preferences: preferences || {},
      docs: docs || {},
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