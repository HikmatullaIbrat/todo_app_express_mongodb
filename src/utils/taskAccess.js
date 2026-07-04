const Team = require("../models/team");

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };
const STATUS_ORDER = { pending: 1, in_progress: 2, completed: 3 };

const isAdminRole = (role) => role === "admin" || role === "superadmin";

const getUserTeamIds = async (userId) => {
  const teams = await Team.find({ members: userId }).select("_id");
  return teams.map((team) => team._id);
};

const buildTaskFilter = async (user, query = {}) => {
  const filter = { deletedAt: null };

  if (query.status) {
    filter.status = query.status.toLowerCase();
  }

  if (query.priority) {
    filter.priority = query.priority.toLowerCase();
  }

  if (query.overdue === "true") {
    filter.dueDate = { $lt: new Date() };
    filter.status = { $ne: "completed" };
  }

  if (query.team) {
    filter.team = query.team;
  }

  if (isAdminRole(user.role)) {
    if (query.userId) {
      filter.$or = [
        { assignedTo: query.userId },
        { createdBy: query.userId },
      ];
    }
    return filter;
  }

  const teamIds = await getUserTeamIds(user.id);

  if (teamIds.length > 0) {
    filter.$or = [
      { team: { $in: teamIds } },
      { assignedTo: user.id },
      { createdBy: user.id },
    ];
  } else {
    filter.$or = [{ assignedTo: user.id }, { createdBy: user.id }];
  }

  return filter;
};

const buildSortOptions = (query = {}) => {
  const sortBy = query.sortBy || "dueDate";
  const sortOrder = query.sortOrder === "desc" ? -1 : 1;

  if (sortBy === "priority") {
    return { priority: sortOrder, dueDate: 1 };
  }

  if (sortBy === "status") {
    return { status: sortOrder, dueDate: 1 };
  }

  return { dueDate: sortOrder, priority: -1 };
};

const sortTasksInMemory = (tasks, query = {}) => {
  const sortBy = query.sortBy || "dueDate";
  const sortOrder = query.sortOrder === "desc" ? -1 : 1;

  return [...tasks].sort((a, b) => {
    if (sortBy === "priority") {
      const diff =
        (PRIORITY_ORDER[a.priority] || 0) - (PRIORITY_ORDER[b.priority] || 0);
      return diff * sortOrder;
    }

    if (sortBy === "status") {
      const diff =
        (STATUS_ORDER[a.status] || 0) - (STATUS_ORDER[b.status] || 0);
      return diff * sortOrder;
    }

    const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    return (aDate - bDate) * sortOrder;
  });
};

const canAccessTask = async (user, task) => {
  if (isAdminRole(user.role)) {
    return true;
  }

  if (task.assignedTo && task.assignedTo.toString() === user.id) {
    return true;
  }

  if (task.createdBy && task.createdBy.toString() === user.id) {
    return true;
  }

  if (task.team) {
    const teamIds = await getUserTeamIds(user.id);
    return teamIds.some((id) => id.toString() === task.team.toString());
  }

  return false;
};

const canModifyTask = async (user, task) => {
  if (isAdminRole(user.role)) {
    return true;
  }

  if (task.assignedTo && task.assignedTo.toString() === user.id) {
    return true;
  }

  if (task.createdBy && task.createdBy.toString() === user.id) {
    return true;
  }

  return false;
};

module.exports = {
  PRIORITY_ORDER,
  STATUS_ORDER,
  isAdminRole,
  getUserTeamIds,
  buildTaskFilter,
  buildSortOptions,
  sortTasksInMemory,
  canAccessTask,
  canModifyTask,
};
