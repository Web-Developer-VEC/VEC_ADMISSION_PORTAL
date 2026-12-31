const express = require("express");
const router = express.Router();
const { verifyToken, authorizeRoles } = require("../middleware/auth.middleware");
const {
  createAdmin,
  getAllAdmins,
  deleteAdmin,
} = require("../controllers/admin.controller");

// All admin management routes are restricted to superadmin only.
router.use(verifyToken, authorizeRoles("superadmin"));

router.post("/create", createAdmin);
router.post("/", createAdmin);
router.get("/", getAllAdmins);
router.get("/list", getAllAdmins);
router.delete("/:id", deleteAdmin);

module.exports = router;
