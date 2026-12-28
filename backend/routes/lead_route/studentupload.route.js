const express = require("express");
const multer = require("multer");
const router = express.Router();
const { verifyToken, authorizeRoles } = require("../../middleware/auth.middleware");
const { uploadStudents } = require("../../controllers/lead_controller/studentupload.controller");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.post(
  "/upload",
  verifyToken,
  authorizeRoles("admin", "superadmin"),
  upload.single("file"),
  uploadStudents
);

module.exports = router;
