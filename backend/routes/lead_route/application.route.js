const express = require('express');
const router = express.Router();
const { uploadApplicationDocs } = require('../../middleware/upload.middleware');
const {
  saveApplication,
  getApplicationByEmail,
  getAllApplications,
  getApplicationStatus
} = require('../../controllers/lead_controller/application.controller');

router.post('/save', uploadApplicationDocs, saveApplication);
router.get('/get_by_email', getApplicationByEmail);
router.get('/get_', getAllApplications);
router.get("/status", getApplicationStatus);

module.exports = router;
