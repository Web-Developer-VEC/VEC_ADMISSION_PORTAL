const express = require('express');
const router = express.Router();
const {
  sendEmailVerificationOtp,
  verifyEmailOtp,
  createRegistration,
  getAllRegistrations
} = require('../controllers/register.controller');


router.post('/send-email-otp', sendEmailVerificationOtp);
router.post('/verify-email-otp', verifyEmailOtp);
router.post('/register', createRegistration);
router.get('/getregister', getAllRegistrations);

module.exports = router;