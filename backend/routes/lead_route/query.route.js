const express = require("express");
const router = express.Router();
const {
  createQuery,
  replyQuery,
  getSingleQuery,
  getAllQueries,
} = require("../../controllers/lead_controller/query.controller");

router.post("/create", createQuery);
router.post("/reply/id", replyQuery);
router.get("/all_query", getAllQueries);
router.get("/id", getSingleQuery);

module.exports = router;
