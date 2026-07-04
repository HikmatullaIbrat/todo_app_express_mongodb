const Notification = require("../models/notification");
const User = require("../models/user");
const Team = require("../models/team");

const formatMemberNames = (members = []) => {
  const names = members
    .map((member) => {
      if (!member) return "";
      if (typeof member === "string") return member;
      if (member.name) return member.name;
      if (member.email) return member.email;
      return member._id?.toString() || "";
    })
    .filter(Boolean);

  return names.length > 0 ? names.join(", ") : "No members listed";
};

const buildTaskNotificationBody = async (task) => {
  const lines = [`Task: ${task.title}`];

  if (task.description) {
    lines.push(`Body: ${task.description}`);
  }

  if (task.team) {
    const team = await Team.findById(task.team).populate("members", "name email role");
    if (team?.members?.length) {
      lines.push(`Team members: ${formatMemberNames(team.members)}`);
    }
  }

  return lines.join("\n");
};

const buildTeamNotificationBody = (team, members = []) => {
  const lines = [`Team: ${team.name || "Team"}`];
  lines.push(`Members: ${formatMemberNames(members)}`);
  return lines.join("\n");
};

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

  const body = await buildTaskNotificationBody(task);
  const notifications = recipients.map((recipientId) => ({
    user: recipientId,
    type: "TASK_ASSIGNED",
    title: "New task assigned",
    body,
    message: body,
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

  const body = `Task "${task.title}" has been marked as completed`;
  const notifications = admins.map((admin) => ({
    user: admin._id,
    type: "TASK_COMPLETED",
    title: "Task completed",
    body,
    message: body,
    task: task._id,
  }));

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
  }
};

const notifyTeamMembers = async (team, members = []) => {
  if (!team?._id) return;

  const recipientIds = members
    .map((member) => member?._id || member)
    .filter(Boolean)
    .map((member) => member.toString());

  if (recipientIds.length === 0) return;

  const uniqueRecipientIds = [...new Set(recipientIds)];
  const body = buildTeamNotificationBody(team, members);

  const notifications = uniqueRecipientIds.map((recipientId) => ({
    user: recipientId,
    type: "TEAM_INVOLVED",
    title: `You were added to ${team.name || "a team"}`,
    body,
    message: body,
    task: null,
  }));

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
  }
};

module.exports = {
  createNotification,
  notifyTaskAssigned,
  notifyTaskCompleted,
  notifyTeamMembers,
  buildTaskNotificationBody,
  buildTeamNotificationBody,
};
