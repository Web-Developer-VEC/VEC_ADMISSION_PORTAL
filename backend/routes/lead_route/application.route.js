const express = require("express");
const router = express.Router();
const { uploadApplicationDocs } = require("../../middleware/upload.middleware");
const { verifyToken, authorizeRoles } = require("../../middleware/auth.middleware");
const {
  saveApplication,
  getApplicationByEmail,
  getAllApplications,
  getApplicationStatus,
  updateApplicationStatus,
} = require("../../controllers/lead_controller/application.controller");

router.post("/save", uploadApplicationDocs, saveApplication);
router.get("/get_by_email", getApplicationByEmail);
router.post("/get_by_email", getApplicationByEmail);
router.get("/get_", getAllApplications);
router.post("/get_", getAllApplications);
router.get("/status", getApplicationStatus);
router.patch("/status", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);
router.put("/status", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);
router.patch("/status/:id", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);
router.put("/status/:id", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);

module.exports = router;
