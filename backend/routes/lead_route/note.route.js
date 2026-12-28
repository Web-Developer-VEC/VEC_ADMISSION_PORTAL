const express = require("express");
const router = express.Router();
const { verifyToken, authorizeRoles } = require("../../middleware/auth.middleware");
const {
  addNote,
  getNotes,
  deleteNote,
} = require("../../controllers/lead_controller/note.controller");

router.post("/add", verifyToken, authorizeRoles("admin", "superadmin"), addNote);
router.post("/", verifyToken, authorizeRoles("admin", "superadmin"), addNote);
router.post("/:id", verifyToken, authorizeRoles("admin", "superadmin"), addNote);
router.get("/", verifyToken, authorizeRoles("admin", "superadmin"), getNotes);
router.get("/:id", verifyToken, authorizeRoles("admin", "superadmin"), getNotes);
router.delete("/:id/:noteId", verifyToken, authorizeRoles("admin", "superadmin"), deleteNote);

module.exports = router;
