const express = require("express");
const router = express.Router();
const { uploadApplicationDocs } = require("../../middleware/upload.middleware");
const { verifyToken, authorizeRoles } = require("../../middleware/auth.middleware");
const {
  preventNoSqlInjection,
  preventSqlInjection,
  preventXmlInjection,
} = require("../../middleware/security");
const {
  saveApplication,
  getApplicationByEmail,
  getAllApplications,
  getApplicationStatus,
  updateApplicationStatus,
  downloadApplicationPdf,
} = require("../../controllers/lead_controller/application.controller");
const {
  addNote,
  getNotes,
  deleteNote,
} = require("../../controllers/lead_controller/note.controller");

router.post(
  "/save",
  uploadApplicationDocs,
  preventNoSqlInjection,
  preventSqlInjection,
  preventXmlInjection,
  saveApplication
);
router.get("/get_by_email", getApplicationByEmail);
router.post("/get_by_email", getApplicationByEmail);
router.get("/get_", getAllApplications);
router.post("/get_", getAllApplications);
router.get("/status", getApplicationStatus);
router.get("/download", downloadApplicationPdf);
router.post("/download", downloadApplicationPdf);
router.get("/download/:id", downloadApplicationPdf);
router.patch("/status", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);
router.put("/status", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);
router.patch("/status/:id", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);
router.put("/status/:id", verifyToken, authorizeRoles("admin", "superadmin"), updateApplicationStatus);
router.post("/note", verifyToken, authorizeRoles("admin", "superadmin"), addNote);
router.post("/note/:id", verifyToken, authorizeRoles("admin", "superadmin"), addNote);
router.get("/note", verifyToken, authorizeRoles("admin", "superadmin"), getNotes);
router.get("/note/:id", verifyToken, authorizeRoles("admin", "superadmin"), getNotes);
router.delete("/note/:id/:noteId", verifyToken, authorizeRoles("admin", "superadmin"), deleteNote);

module.exports = router;
