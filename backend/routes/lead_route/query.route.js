const express = require("express");
const router = express.Router();
const { uploadQueryAttachment } = require("../../middleware/upload.middleware");
const {
  preventNoSqlInjection,
  preventSqlInjection,
  preventXmlInjection,
} = require("../../middleware/security");
const {
  createQuery,
  replyQuery,
  getSingleQuery,
  getAllQueries,
  getQueriesByEmail,
} = require("../../controllers/lead_controller/query.controller");

router.post(
  "/create",
  uploadQueryAttachment,
  preventNoSqlInjection,
  preventSqlInjection,
  preventXmlInjection,
  createQuery
);
router.post(
  "/",
  uploadQueryAttachment,
  preventNoSqlInjection,
  preventSqlInjection,
  preventXmlInjection,
  createQuery
);
router.post("/reply", replyQuery);
router.post("/reply/:id", replyQuery);
router.put("/reply/:id", replyQuery);
router.post("/:id/reply", replyQuery);
router.put("/:id/reply", replyQuery);
router.get("/lead", getQueriesByEmail);
router.get("/by-email", getQueriesByEmail);
router.get("/by-email/:email", getQueriesByEmail);
router.get("/", getAllQueries);
router.get("/:id", getSingleQuery);

module.exports = router;
