const express = require("express");

const router = express.Router();

const register = require("./register.route");

router.use("/student", register);


module.exports = router;