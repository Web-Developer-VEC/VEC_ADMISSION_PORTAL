const express = require("express");

const router = express.Router();

const register = require("./register.route");
const loginRoutes = require('./login.route');
router.use("/student", register);
router.use("/login",loginRoutes)

module.exports = router;