const express = require('express');
const router = express.Router();

const register = require('./register.route');
const loginRoutes = require('./login.route');
const applicationRoutes = require('./lead_route/application.route');

router.use('/application', applicationRoutes);
router.use('/student', register);
router.use('/login', loginRoutes);

module.exports = router;