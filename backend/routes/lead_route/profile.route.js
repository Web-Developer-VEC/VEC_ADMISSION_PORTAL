const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
} = require("../../controllers/lead_controller/profile.controller");

router.get("/", getProfile);
router.get("/get_by_email", getProfile);
router.put("/update", updateProfile);

module.exports = router;
