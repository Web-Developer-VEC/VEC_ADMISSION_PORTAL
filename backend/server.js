const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/db");
const Routes = require("./routes/index.route");
const healthRoutes = require("./routes/health.route");
const {
  helmetSecurity,
  mongoHealthGuard,
  preventNoSqlInjection,
  preventSqlInjection,
  rejectXmlContentType,
  preventXmlInjection,
} = require("./middleware/security");

const app = express();
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");
app.use(helmetSecurity);

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Content-Disposition"],
  })
);

app.use(rejectXmlContentType);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use(preventNoSqlInjection);
app.use(preventSqlInjection);
app.use(preventXmlInjection);

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const tag = res.statusCode >= 400 ? "[ERROR]" : "[SUCCESS]";
    console.log(`${tag} ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

connectDB();

// Health routes are mounted before mongoHealthGuard so diagnostics still return 503 JSON.
app.use("/api/health", healthRoutes);
app.use("/api", mongoHealthGuard, Routes);

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    console.error(`[ERROR] Malformed JSON on ${req.method} ${req.originalUrl}`);
    return res.status(400).json({ error: "Malformed JSON payload" });
  }
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`[SUCCESS] Server running on port ${PORT}`);
});
