const express = require('express');
const router = express.Router();
const {
  createRegistration,
  getAllRegistrations
} = require('../controllers/register.controller');

router.post('/register', createRegistration);
router.get('/getregister', getAllRegistrations);

module.exports = router;