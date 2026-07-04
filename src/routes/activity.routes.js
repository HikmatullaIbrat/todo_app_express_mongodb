const express = require("express");
const router = express.Router();

const { getActivityLogs } = require("../controllers/activity.controller");

const auth = require("../middleware/auth.middleware");

router.get("/", auth, getActivityLogs);

module.exports = router;
