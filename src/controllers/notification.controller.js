const Notification = require("../models/notification");

const formatNotification = (notification) => ({
  _id: notification._id,
  id: notification._id,
  title: notification.title || notification.message || "Notification",
  body: notification.body || notification.message || "",
  message: notification.body || notification.message || "",
  type: notification.type,
  read: notification.read,
  task: notification.task,
  createdAt: notification.createdAt,
  updatedAt: notification.updatedAt,
});

const getNotifications = async (req, res) => {
  try {
    const filter = { user: req.user.id };

    if (req.query.unread === "true") {
      filter.read = false;
    }

    const notifications = await Notification.find(filter)
      .populate("task", "title status")
      .sort({ createdAt: -1 });

    const unreadCount = await Notification.countDocuments({
      user: req.user.id,
      read: false,
    });

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications.map(formatNotification),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      user: req.user.id,
      read: false,
    });

    res.status(200).json({ success: true, unreadCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({ success: true, data: formatNotification(notification) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { user: req.user.id, read: false },
      { read: true }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      updatedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
