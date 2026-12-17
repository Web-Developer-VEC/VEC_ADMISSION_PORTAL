const express = require("express");
const router = express.Router();
const {
  getAllMasterData,
  getCitiesByState,
  getCoursesByProgram
} = require("../controllers/registerpagedata.controller");

router.get("/", getAllMasterData);
router.get("/cities", getCitiesByState);
router.get("/courses", getCoursesByProgram);

module.exports = router;
