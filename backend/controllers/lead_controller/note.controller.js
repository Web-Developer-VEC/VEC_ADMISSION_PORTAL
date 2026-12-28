const { mongoose } = require("../../config/db");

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

const addNote = async (req, res) => {
  try {
    const noteText =
      req.body?.note ||
      req.body?.text ||
      req.body?.message ||
      req.body?.content;

    if (!noteText || noteText.toString().trim() === "") {
      console.error("[ERROR] Add note: Note text is required");
      return res.status(400).json({ error: "Note text is required" });
    }

    const filter = buildApplicationFilter({
      id: req.params.id || req.body?.id,
      applicationNo: req.body?.applicationNo,
      email: req.body?.email || req.body?.gmail,
    });

    if (!filter) {
      console.error("[ERROR] Add note: Missing applicationNo, id, or email");
      return res.status(400).json({
        error: "Provide applicationNo, id, or email to identify the application",
      });
    }

    const applicationsCollection = mongoose.connection.collection("Applications");
    const existingApplication = await applicationsCollection.findOne(filter);

    if (!existingApplication) {
      console.error("[ERROR] Add note: Application not found");
      return res.status(404).json({ error: "Application not found" });
    }

    const now = new Date();
    const noteEntry = {
      _id: new mongoose.Types.ObjectId(),
      note: noteText.toString().trim(),
      addedBy: {
        id: req.user?.id || null,
        email: req.user?.email || "",
        role: req.user?.role || "",
      },
      createdAt: now,
    };

    await applicationsCollection.updateOne(
      { _id: existingApplication._id },
      {
        $push: { notes: noteEntry },$set: { updatedAt: now },
      }
    );

    const updatedNotes = Array.isArray(existingApplication.notes)
      ? [...existingApplication.notes, noteEntry]
      : [noteEntry];

    console.log(
      `[SUCCESS] Note added to ${existingApplication.applicationNo} by ${noteEntry.addedBy.role} (${noteEntry.addedBy.email})`
    );

    return res.status(201).json({
      message: "Note added successfully",
      applicationNo: existingApplication.applicationNo,
      data: noteEntry,
      notes: updatedNotes,
    });
  } catch (error) {
    console.error("[ERROR] Failed to add note:", error.message);
    return res.status(500).json({
      error: "Failed to add note",
      details: error.message,
    });
  }
};

const getNotes = async (req, res) => {
  try {
    const filter = buildApplicationFilter({
      id: req.params.id || req.query.id || req.body?.id,
      applicationNo: req.query.applicationNo || req.body?.applicationNo,
      email: req.query.email || req.query.gmail || req.body?.email || req.body?.gmail,
    });

    if (!filter) {
      console.error("[ERROR] Get notes: Missing applicationNo, id, or email");
      return res.status(400).json({
        error: "Provide applicationNo, id, or email to fetch notes",
      });
    }

    const application = await mongoose.connection
      .collection("Applications")
      .findOne(filter, {
        projection: {
          applicationNo: 1,
          "personalDetails.basicInfo.email": 1,
          notes: 1,
        },
      });

    if (!application) {
      console.error("[ERROR] Get notes: Application not found");
      return res.status(404).json({ error: "Application not found" });
    }

    console.log(`[SUCCESS] Fetched notes for ${application.applicationNo}`);
    return res.json({
      applicationNo: application.applicationNo,
      email: application.personalDetails?.basicInfo?.email || "",
      notes: application.notes || [],
    });
  } catch (error) {
    console.error("[ERROR] Failed to fetch notes:", error.message);
    return res.status(500).json({
      error: "Failed to fetch notes",
      details: error.message,
    });
  }
};

const deleteNote = async (req, res) => {
  try {
    const noteId = req.params.noteId || req.body?.noteId;
    if (!noteId || !/^[a-fA-F0-9]{24}$/.test(noteId.toString().trim())) {
      return res.status(400).json({ error: "Valid noteId is required" });
    }

    const filter = buildApplicationFilter({
      id: req.params.id || req.body?.id,
      applicationNo: req.body?.applicationNo,
      email: req.body?.email || req.body?.gmail,
    });

    if (!filter) {
      return res.status(400).json({
        error: "Provide applicationNo, id, or email to identify the application",
      });
    }

    const applicationsCollection = mongoose.connection.collection("Applications");
    const existingApplication = await applicationsCollection.findOne(filter);

    if (!existingApplication) {
      return res.status(404).json({ error: "Application not found" });
    }

    await applicationsCollection.updateOne(
      { _id: existingApplication._id },
      {
        $pull: { notes: { _id: new mongoose.Types.ObjectId(noteId.toString().trim()) } },$set: { updatedAt: new Date() },
      }
    );

    console.log(`[SUCCESS] Note ${noteId} deleted from ${existingApplication.applicationNo}`);
    return res.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("[ERROR] Failed to delete note:", error.message);
    return res.status(500).json({
      error: "Failed to delete note",
      details: error.message,
    });
  }
};

module.exports = {
  addNote,
  getNotes,
  deleteNote,
};
