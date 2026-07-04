const Notification = require("../models/notification");
const User = require("../models/user");

const createNotification = async ({ userId, type, title, body, message, taskId }) => {
  try {
    const notificationTitle = title || (type === "TASK_ASSIGNED" ? "New task assigned" : "Task updated");
    const notificationBody = body || message || "You have a new notification.";

    await Notification.create({
      user: userId,
      type,
      title: notificationTitle,
      body: notificationBody,
      message: notificationBody,
      task: taskId,
    });
  } catch (error) {
    console.error("Failed to create notification:", error.message);
  }
};

const notifyTaskAssigned = async (task, assigneeId) => {
  if (!assigneeId) return;

  const recipients = [assigneeId];
  const admins = await User.find({
    role: { $in: ["admin", "superadmin"] },
  }).select("_id");

  admins.forEach((admin) => {
    if (!recipients.some((recipientId) => recipientId.toString() === admin._id.toString())) {
      recipients.push(admin._id);
    }
  });

  const notifications = recipients.map((recipientId) => ({
    user: recipientId,
    type: "TASK_ASSIGNED",
    title: "New task assigned",
    body: `A new task has been assigned: "${task.title}"`,
    message: `A new task has been assigned: "${task.title}"`,
    task: task._id,
  }));

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
  }
};

const notifyTaskCompleted = async (task) => {
  const admins = await User.find({
    role: { $in: ["admin", "superadmin"] },
  }).select("_id");

  const notifications = admins.map((admin) => ({
    user: admin._id,
    type: "TASK_COMPLETED",
    title: "Task completed",
    body: `Task "${task.title}" has been marked as completed`,
    message: `Task "${task.title}" has been marked as completed`,
    task: task._id,
  }));

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
  }
};

module.exports = {
  createNotification,
  notifyTaskAssigned,
  notifyTaskCompleted,
};
