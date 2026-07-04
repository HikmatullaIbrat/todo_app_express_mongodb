const ActivityLog = require("../models/activityLog");
const { isAdminRole } = require("../utils/taskAccess");

const getActivityLogs = async (req, res) => {
  try {
    const filter = {};

    if (req.query.userId) {
      if (
        !isAdminRole(req.user.role) &&
        req.query.userId !== req.user.id
      ) {
        return res.status(403).json({ success: false, message: "Forbidden" });
      }
      filter.user = req.query.userId;
    } else if (req.user.role === "employee") {
      filter.user = req.user.id;
    }

    if (req.query.action) {
      filter.action = req.query.action;
    }

    const limit = parseInt(req.query.limit, 10) || 50;

    const logs = await ActivityLog.find(filter)
      .populate("user", "name email role")
      .populate("task", "title status")
      .sort({ createdAt: -1 })
      .limit(limit);

    const formatted = logs.map((log) => ({
      user: log.user?.name,
      action: log.action,
      task: log.taskTitle || log.task?.title,
      createdAt: log.createdAt,
      metadata: log.metadata,
    }));

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getActivityLogs };
