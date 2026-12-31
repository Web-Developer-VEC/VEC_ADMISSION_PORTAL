const express = require('express');
const router = express.Router();

const register = require('./register.route');
const loginRoutes = require('./login.route');
const applicationRoutes = require('./lead_route/application.route');
const registerpageRoutes = require("./registerpagedata.route");
const profileRoutes = require("./lead_route/profile.route");
const queryRoutes = require("./lead_route/query.route");
const calenderRoutes = require("./lead_route/calender.route");
const noteRoutes = require("./lead_route/note.route");
const studentUploadRoutes = require("./lead_route/studentupload.route");
const adminRoutes = require("./admin.route");






router.use("/admin", adminRoutes);
router.use("/student-upload", studentUploadRoutes);
router.use("/note", noteRoutes);
router.use("/calender", calenderRoutes);
router.use("/query", queryRoutes);
router.use("/profile", profileRoutes);
router.use('/application', applicationRoutes);
router.use('/student', register);
router.use('/login', loginRoutes);
router.use('/pagedata',registerpageRoutes );

module.exports = router;
