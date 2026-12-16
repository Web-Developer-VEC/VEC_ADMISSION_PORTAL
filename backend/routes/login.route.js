const express = require('express');
const router = express.Router();
const {
  loginWithPassword,
  sendOtp,
  verifyOtpLogin,login
} = require('../controllers/login.controller');
router.post('/', login);

router.post('/password', loginWithPassword);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtpLogin);


module.exports = router;