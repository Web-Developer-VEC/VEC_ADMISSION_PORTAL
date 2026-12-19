const express = require("express");
const router = express.Router();
const {
  setCalenderEvent,
  getCalenderEvents,
} = require("../../controllers/lead_controller/calender.controller");

router.post("/set", setCalenderEvent);
router.post("/", setCalenderEvent);
router.get("/", getCalenderEvents);
router.get("/:email", getCalenderEvents);

module.exports = router;
