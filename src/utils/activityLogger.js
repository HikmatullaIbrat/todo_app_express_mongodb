const ActivityLog = require("../models/activityLog");

const logActivity = async ({ userId, action, task, taskTitle, metadata = {} }) => {
  try {
    await ActivityLog.create({
      user: userId,
      action,
      task: task?._id || task,
      taskTitle: taskTitle || task?.title,
      metadata,
    });
  } catch (error) {
    console.error("Failed to log activity:", error.message);
  }
};

module.exports = { logActivity };
