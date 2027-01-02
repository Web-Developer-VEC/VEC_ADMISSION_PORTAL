const { mongoose } = require("../../config/db");

const READY_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * Checks MongoDB connectivity and measures ping latency.
 * Does not expose connection strings or credentials.
 */
const getMongoHealthStatus = async () => {
  const stateCode = mongoose.connection.readyState;
  const state = READY_STATES[stateCode] || "unknown";
  const database = mongoose.connection.name || null;
  const uptimeSeconds = Math.floor(process.uptime());

  if (stateCode !== 1 || !mongoose.connection.db) {
    return {
      healthy: false,
      status: "unhealthy",
      state,
      stateCode,
      database,
      pingMs: null,
      uptimeSeconds,
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const start = Date.now();
    await mongoose.connection.db.admin().ping();
    const pingMs = Date.now() - start;

    return {
      healthy: true,
      status: "ok",
      state,
      stateCode,
      database,
      pingMs,
      uptimeSeconds,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error("[ERROR] MongoDB health ping failed:", error.message);
    return {
      healthy: false,
      status: "unhealthy",
      state: "unreachable",
      stateCode,
      database,
      pingMs: null,
      uptimeSeconds,
      timestamp: new Date().toISOString(),
    };
  }
};

/**
 * Middleware that rejects API requests with 503 when MongoDB is not connected.
 * Mount health check routes before this middleware so diagnostics remain reachable.
 */
const mongoHealthGuard = (req, res, next) => {
  const stateCode = mongoose.connection.readyState;
  if (stateCode !== 1) {
    const state = READY_STATES[stateCode] || "unknown";
    console.error(`[ERROR] MongoDB unavailable (${state}) for ${req.method} ${req.originalUrl}`);
    return res.status(503).json({
      error: "Database service unavailable. Please try again later.",
      code: "MONGO_UNAVAILABLE",
      state,
    });
  }
  next();
};

module.exports = {
  getMongoHealthStatus,
  mongoHealthGuard,
  READY_STATES,
};
