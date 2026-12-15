const { mongoose } = require('../config/db');

// POST /api/register
const createRegistration = async (req, res) => {
  try {
    const { name, email, phone, state, city, program, course } = req.body;

    if (!name || !email || !phone || !state || !city || !program || !course) {
      return res.status(400).json({
        error: 'All fields are required: name, email, phone, state, city, program, course'
      });
    }

    const collection = mongoose.connection.collection('Users');

    // Check for duplicate email
    const existing = await collection.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'Email is already registered' });
    }

    const newRegistration = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      state: state.trim(),
      city: city.trim(),
      program: program.trim(),
      course: course.trim(),
      createdAt: new Date()
    };

    const result = await collection.insertOne(newRegistration);

    res.status(201).json({
      message: 'Registration saved to MongoDB',
      data: { _id: result.insertedId, ...newRegistration }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// GET /api/register
const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await mongoose.connection
      .collection('Users')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch registrations', details: error.message });
  }
};

module.exports = {
  createRegistration,
  getAllRegistrations
};