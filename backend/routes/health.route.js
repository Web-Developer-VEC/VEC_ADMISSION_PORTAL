const express = require("express");
const router = express.Router();
const { getMongoHealthStatus } = require("../middleware/security/mongoHealth.middleware");

const handleMongoHealth = async (req, res) => {
  const health = await getMongoHealthStatus();
  const statusCode = health.healthy ? 200 : 503;

  return res.status(statusCode).json({
    service: "vec-admission-portal-backend",
    database: health,
  });
};

router.get("/", handleMongoHealth);
router.get("/mongo", handleMongoHealth);

module.exports = router;
