const express = require('express');
const router = express.Router();
const { uploadApplicationDocs } = require('../../middleware/upload.middleware');
const {
  saveApplication,
  getApplicationByEmail,
  getAllApplications,
  getApplicationStatus
} = require('../../controllers/lead_controller/application.controller');
const { verifyToken, authorizeRoles } = require("../../middleware/auth.middleware");

router.post('/save', uploadApplicationDocs, saveApplication);
router.get('/get_by_email', getApplicationByEmail);
router.get('/get_',verifyToken, authorizeRoles("admin"), getAllApplications);
router.get("/status", getApplicationStatus);

module.exports = router;
