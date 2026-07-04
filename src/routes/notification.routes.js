const express = require("express");
const router = express.Router();

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
} = require("../controllers/notification.controller");

const auth = require("../middleware/auth.middleware");

router.get("/unread-count", auth, getUnreadCount);
router.get("/", auth, getNotifications);
router.patch("/mark-all-read", auth, markAllAsRead);
router.patch("/:id/read", auth, markAsRead);
router.patch("/:id", auth, markAsRead);

module.exports = router;
