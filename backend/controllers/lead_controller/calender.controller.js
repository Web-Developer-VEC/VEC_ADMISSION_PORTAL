const { mongoose } = require("../../config/db");

const setCalenderEvent = async (req, res) => {
  try {
    const email = req.body.email || req.user?.email;
    const {
      title,
      date,
      time = "",
      endTime = "",
      description = "",
      type = "General",
      status = "Scheduled",
    } = req.body;

    if (!email || !title || !date) {
      console.error("[ERROR] Set calender event: email, title, and date are required");
      return res.status(400).json({
        error: "email, title, and date are required",
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const usersCollection = mongoose.connection.collection("Users");
    const calenderCollection = mongoose.connection.collection("CalenderEvents");

    const user = await usersCollection.findOne({ email: cleanEmail });
    const now = new Date();

    const newEvent = {
      userId: user ? user._id : null,
      email: cleanEmail,
      name: (req.body.name || user?.name || "").toString().trim(),
      title: title.toString().trim(),
      date: date.toString().trim(),
      time: time.toString().trim(),
      endTime: endTime.toString().trim(),
      description: description.toString().trim(),
      type: type.toString().trim(),
      status: status.toString().trim(),
      createdAt: now,
      updatedAt: now,
    };

    const result = await calenderCollection.insertOne(newEvent);

    console.log("[SUCCESS] Calender event created for:", cleanEmail);
    return res.status(201).json({
      message: "Calender event saved successfully",
      data: { _id: result.insertedId, ...newEvent },
    });
  } catch (error) {
    console.error("[ERROR] Failed to create calender event:", error.message);
    return res.status(500).json({
      error: "Failed to create calender event",
      details: error.message,
    });
  }
};

const getCalenderEvents = async (req, res) => {
  try {
    const rawEmail =
      req.query.email ||
      req.params.email ||
      req.body?.email ||
      req.user?.email;

    const filter = {};
    if (rawEmail) {
      filter.email = rawEmail.toString().toLowerCase().trim();
    }
    if (req.query.date) {
      filter.date = req.query.date.toString().trim();
    }
    if (req.query.status) {
      filter.status = req.query.status.toString().trim();
    }

    const events = await mongoose.connection
      .collection("CalenderEvents")
      .find(filter)
      .sort({ date: 1, time: 1 })
      .toArray();

    console.log(`[SUCCESS] Fetched ${events.length} calender events`);
    return res.json(events);
  } catch (error) {
    console.error("[ERROR] Failed to fetch calender events:", error.message);
    return res.status(500).json({
      error: "Failed to fetch calender events",
      details: error.message,
    });
  }
};

const getEventsByEmail = async (req, res) => {
  try {
    const rawEmail =
      req.query.email ||
      req.params.email ||
      req.body?.email ||
      req.user?.email;

    if (!rawEmail) {
      console.error("[ERROR] Get events by email: Email is required");
      return res.status(400).json({ error: "Email is required" });
    }

    const cleanEmail = rawEmail.toString().toLowerCase().trim();
    const filter = { email: cleanEmail };

    if (req.query.date) {
      filter.date = req.query.date.toString().trim();
    }
    if (req.query.status) {
      filter.status = req.query.status.toString().trim();
    }
    if (req.query.type) {
      filter.type = req.query.type.toString().trim();
    }

    const events = await mongoose.connection
      .collection("CalenderEvents")
      .find(filter)
      .sort({ date: 1, time: 1 })
      .toArray();

    console.log(`[SUCCESS] Fetched ${events.length} calender events for:`, cleanEmail);
    return res.json(events);
  } catch (error) {
    console.error("[ERROR] Failed to fetch calender events by email:", error.message);
    return res.status(500).json({
      error: "Failed to fetch calender events by email",
      details: error.message,
    });
  }
};

const getAllEvents = async (req, res) => {
  try {
    const filter = {};

    if (req.query.date) {
      filter.date = req.query.date.toString().trim();
    }
    if (req.query.status) {
      filter.status = req.query.status.toString().trim();
    }
    if (req.query.type) {
      filter.type = req.query.type.toString().trim();
    }

    const events = await mongoose.connection
      .collection("CalenderEvents")
      .find(filter)
      .sort({ date: 1, time: 1 })
      .toArray();

    console.log(`[SUCCESS] Fetched all ${events.length} calender events`);
    return res.json(events);
  } catch (error) {
    console.error("[ERROR] Failed to fetch all calender events:", error.message);
    return res.status(500).json({
      error: "Failed to fetch all calender events",
      details: error.message,
    });
  }
};

module.exports = {
  setCalenderEvent,
  getCalenderEvents,
  getEventsByEmail,
  getAllEvents,
};
