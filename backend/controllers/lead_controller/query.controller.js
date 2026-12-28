const { mongoose } = require("../../config/db");

const VALID_STATUSES = ["Open", "Answered", "Closed"];
let isQueryIndexReady = false;

const getDb = () => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error("MongoDB is not connected");
  }
  return mongoose.connection.db;
};

const generateUniqueQueryId = async () => {
  const db = getDb();

  if (!isQueryIndexReady) {
    await db
      .collection("Queries")
      .createIndex({ queryId: 1 }, { unique: true, sparse: true });
    isQueryIndexReady = true;
  }

  const year = new Date().getFullYear();
  const counterId = `queryId_${year}`;

  const result = await db.collection("Counters").findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );

  const seq = result?.value?.seq ?? result?.seq ?? 1;
  return `QRY${year}${String(seq).padStart(5, "0")}`;
};

const buildQueryFilter = (id) => {
  const cleanId = id.toString().trim();
  const isHexObjectId = /^[a-fA-F0-9]{24}$/.test(cleanId);

  if (isHexObjectId) {
    return { _id: new mongoose.Types.ObjectId(cleanId) };
  }

  return { queryId: cleanId.toUpperCase() };
};

const createQuery = async (req, res) => {
  try {
    const db = getDb();
    const email = req.body.email || req.user?.email;
    const { name, phone, category = "General", subject } = req.body;
    const message = req.body.message || req.body.description || req.body.query;

    if (!email || !subject || !message) {
      console.error("[ERROR] Create query: Missing email, subject, or message");
      return res.status(400).json({
        error: "email, subject, and message are required",
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const usersCollection = db.collection("Users");
    const queriesCollection = db.collection("Queries");

    const user = await usersCollection.findOne({ email: cleanEmail });
    const queryId = await generateUniqueQueryId();
    const now = new Date();

    const newQuery = {
      queryId,
      userId: user ? user._id : null,
      name: (name || user?.name || "").toString().trim(),
      email: cleanEmail,
      phone: (phone || user?.phone || "").toString().trim(),
      category: category.toString().trim(),
      subject: subject.toString().trim(),
      message: message.toString().trim(),
      status: "Open",
      replies: [],
      createdAt: now,
      updatedAt: now,
    };

    const result = await queriesCollection.insertOne(newQuery);

    if (!result.acknowledged || !result.insertedId) {
      throw new Error("MongoDB did not acknowledge query insert");
    }

    console.log(
      `[SUCCESS] Saved ${queryId} in ${db.databaseName}.Queries (_id: ${result.insertedId})`
    );

    return res.status(201).json({
      message: "Query created successfully",
      data: { _id: result.insertedId, ...newQuery },
    });
  } catch (error) {
    console.error("[ERROR] Failed to create query:", error.message);
    return res.status(500).json({
      error: "Failed to create query",
      details: error.message,
    });
  }
};

const replyQuery = async (req, res) => {
  try {
    const db = getDb();
    const id = req.params.id || req.body.id || req.body._id || req.body.queryId;
    const replyMessage =
      req.body.reply ||
      req.body.message ||
      req.body.replyMessage ||
      req.body.text ||
      req.body.response;
    const senderRole = (req.body.senderRole || req.body.role || req.user?.role || "admin")
      .toString()
      .toLowerCase()
      .trim();
    const senderEmail = (req.body.senderEmail || req.body.email || req.user?.email || "")
      .toString()
      .toLowerCase()
      .trim();
    const senderName = (req.body.senderName || req.body.name || "").toString().trim();
    const requestedStatus = req.body.status;

    if (!id || !replyMessage) {
      console.error("[ERROR] Reply query: Missing query ID or reply message");
      return res.status(400).json({
        error: "Query id and reply message are required",
      });
    }

    if (requestedStatus && !VALID_STATUSES.includes(requestedStatus)) {
      return res.status(400).json({
        error: "Invalid status. Allowed values: Open, Answered, Closed",
      });
    }

    const queriesCollection = db.collection("Queries");
    const filter = buildQueryFilter(id);
    const existingQuery = await queriesCollection.findOne(filter);

    if (!existingQuery) {
      console.error("[ERROR] Reply query: Query not found ->", id);
      return res.status(404).json({ error: "Query not found" });
    }

    const now = new Date();
    const replyEntry = {
      senderRole,
      senderName,
      senderEmail,
      message: replyMessage.toString().trim(),
      repliedAt: now,
    };

    const nextStatus = requestedStatus || (senderRole === "admin" ? "Answered" : "Open");
    const updatedReplies = Array.isArray(existingQuery.replies)
      ? [...existingQuery.replies, replyEntry]
      : [replyEntry];

    await queriesCollection.updateOne(
      { _id: existingQuery._id },
      {
        $set: {
          replies: updatedReplies,
          status: nextStatus,
          updatedAt: now,
        },
      }
    );

    const updatedQuery = {
      ...existingQuery,
      replies: updatedReplies,
      status: nextStatus,
      updatedAt: now,
    };

    console.log(`[SUCCESS] Reply added to ${updatedQuery.queryId} (${nextStatus})`);
    return res.json({
      message: "Reply sent successfully",
      data: updatedQuery,
    });
  } catch (error) {
    console.error("[ERROR] Failed to reply to query:", error.message);
    return res.status(500).json({
      error: "Failed to reply to query",
      details: error.message,
    });
  }
};

const getSingleQuery = async (req, res) => {
  try {
    const db = getDb();
    const id = req.params.id || req.query.id || req.query.queryId;

    if (!id) {
      console.error("[ERROR] Get single query: Query ID is required");
      return res.status(400).json({ error: "Query id is required" });
    }

    const queryDoc = await db
      .collection("Queries")
      .findOne(buildQueryFilter(id));

    if (!queryDoc) {
      console.error("[ERROR] Query not found ->", id);
      return res.status(404).json({ error: "Query not found" });
    }

    console.log(`[SUCCESS] Fetched query ${queryDoc.queryId}`);
    return res.json(queryDoc);
  } catch (error) {
    console.error("[ERROR] Failed to fetch query:", error.message);
    return res.status(500).json({
      error: "Failed to fetch query",
      details: error.message,
    });
  }
};

const getAllQueries = async (req, res) => {
  try {
    const db = getDb();
    const filter = {};

    if (req.query.email) {
      filter.email = req.query.email.toString().toLowerCase().trim();
    }

    if (req.query.status) {
      filter.status = req.query.status.toString().trim();
    }

    if (req.query.category) {
      filter.category = req.query.category.toString().trim();
    }

    const queries = await db
      .collection("Queries")
      .find(filter)
      .sort({ updatedAt: -1 })
      .toArray();

    console.log(`[SUCCESS] Fetched ${queries.length} queries from ${db.databaseName}.Queries`);
    return res.json(queries);
  } catch (error) {
    console.error("[ERROR] Failed to fetch queries:", error.message);
    return res.status(500).json({
      error: "Failed to fetch queries",
      details: error.message,
    });
  }
};

const getQueriesByEmail = async (req, res) => {
  try {
    const db = getDb();
    const rawEmail =
      req.query.email ||
      req.params.email ||
      req.body?.email ||
      req.user?.email;

    if (!rawEmail) {
      console.error("[ERROR] Get queries by email: Email is required");
      return res.status(400).json({ error: "Email is required" });
    }

    const cleanEmail = rawEmail.toString().toLowerCase().trim();
    const queries = await db
      .collection("Queries")
      .find(
        { email: cleanEmail },
        {
          projection: {
            _id: 0,
            queryId: 1,
            category: 1,
            subject: 1,
            message: 1,
            status: 1,
            replies: 1,
            createdAt: 1,
          },
        }
      )
      .sort({ updatedAt: -1 })
      .toArray();

    const formattedQueries = queries.map((q) => {
      const item = {
        queryNo: q.queryId,
        type: q.category || "General",
        subject: q.subject || "",
        query: q.message || "",
        status: q.status || "Open",
      };

      if (Array.isArray(q.replies) && q.replies.length > 0) {
        item.replies = q.replies;
      }

      return item;
    });

    console.log(`[SUCCESS] Fetched ${formattedQueries.length} queries for ${cleanEmail}`);
    return res.json(formattedQueries);
  } catch (error) {
    console.error("[ERROR] Failed to fetch queries by email:", error.message);
    return res.status(500).json({
      error: "Failed to fetch queries by email",
      details: error.message,
    });
  }
};

module.exports = {
  createQuery,
  replyQuery,
  getSingleQuery,
  getAllQueries,
  getQueriesByEmail,
};
