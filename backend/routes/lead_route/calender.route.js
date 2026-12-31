const express = require("express");
const router = express.Router();
const {
  setCalenderEvent,
  getCalenderEvents,
  getEventsByEmail,
  getAllEvents,
} = require("../../controllers/lead_controller/calender.controller");

router.post("/set", setCalenderEvent);
router.post("/", setCalenderEvent);
router.get("/all", getAllEvents);
router.get("/by-email", getEventsByEmail);
router.get("/by-email/:email", getEventsByEmail);
router.get("/", getCalenderEvents);
router.get("/:email", getEventsByEmail);

module.exports = router;
