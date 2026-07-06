const Task = require("../models/task");
const {
  buildTaskFilter,
  buildSortOptions,
  sortTasksInMemory,
  canAccessTask,
  canModifyTask,
  isAdminRole,
  getAuthenticatedUserId,
} = require("../utils/taskAccess");
const { logActivity } = require("../utils/activityLogger");
const {
  notifyTaskAssigned,
  notifyTaskCompleted,
} = require("../utils/notificationService");
const { validateTaskTitle } = require("../utils/taskTitle");

const populateOptions = [
  { path: "createdBy", select: "name email role" },
  { path: "assignedTo", select: "name email role" },
  { path: "team", select: "name" },
];

const normalizeEnums = (body) => {
  if (body.status) body.status = body.status.toLowerCase();
  if (body.priority) body.priority = body.priority.toLowerCase();
};

const createTask = async (req, res) => {
  try {
    normalizeEnums(req.body);

    const titleValidation = validateTaskTitle(req.body.title);
    if (!titleValidation.isValid) {
      return res.status(400).json({ success: false, message: titleValidation.message });
    }

    const authenticatedUserId = getAuthenticatedUserId(req.user);
    const task = new Task({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      dueDate: req.body.dueDate,
      reminderDate: req.body.reminderDate,
      createdBy: authenticatedUserId,
      assignedTo: req.body.assignedTo || authenticatedUserId,
      team: req.body.team,
      owner: authenticatedUserId,
    });

    await task.save();
    await task.populate(populateOptions);

    await logActivity({
      userId: req.user.id,
      action: "CREATE_TASK",
      task,
    });

    if (
      req.body.assignedTo &&
      req.body.assignedTo.toString() !== req.user.id.toString()
    ) {
      await notifyTaskAssigned(task, req.body.assignedTo);
      await logActivity({
        userId: req.user.id,
        action: "ASSIGN_TASK",
        task,
        metadata: { assignedTo: req.body.assignedTo },
      });
    }

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const filter = await buildTaskFilter(req.user, req.query);
    const sortOptions = buildSortOptions(req.query);

    let tasks = await Task.find(filter)
      .populate(populateOptions)
      .sort(sortOptions);

    if (req.query.sortBy === "priority" || req.query.sortBy === "status") {
      tasks = sortTasksInMemory(tasks, req.query);
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getOverdueTasks = async (req, res) => {
  try {
    const filter = await buildTaskFilter(req.user, {
      ...req.query,
      overdue: "true",
    });

    const effectiveQuery = {
      ...req.query,
      sortBy: req.query.sortBy || "priority",
      sortOrder: req.query.sortOrder || "desc",
    };

    let tasks = await Task.find(filter)
      .populate(populateOptions)
      .sort(buildSortOptions(effectiveQuery));

    if (effectiveQuery.sortBy === "priority" || effectiveQuery.sortBy === "status") {
      tasks = sortTasksInMemory(tasks, effectiveQuery);
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      deletedAt: null,
    }).populate(populateOptions);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const hasAccess = await canAccessTask(req.user, task);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    normalizeEnums(req.body);

    const titleValidation = validateTaskTitle(req.body.title);
    if (req.body.title && !titleValidation.isValid) {
      return res.status(400).json({ success: false, message: titleValidation.message });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      deletedAt: null,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const isSuperAdmin = req.user?.role === "superadmin";
    const isAdmin = req.user?.role === "admin";
    const authenticatedUserId = getAuthenticatedUserId(req.user);
    const isOwner = authenticatedUserId && task.createdBy?.toString() === authenticatedUserId;
    const isAssignee = authenticatedUserId && task.assignedTo?.toString() === authenticatedUserId;
    const canModify = isSuperAdmin || isAdmin || isOwner || isAssignee;

    if (!canModify) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const previousStatus = task.status;
    const previousAssignee = task.assignedTo?.toString();

    if (req.body.status === "completed" && previousStatus !== "completed") {
      req.body.completedAt = new Date();
    }

    if (req.body.status && req.body.status !== "completed") {
      req.body.completedAt = null;
    }

    const payload = {
      ...req.body,
      createdBy: req.body.createdBy || task.createdBy || authenticatedUserId,
      owner: req.body.owner || task.owner || authenticatedUserId,
    };

    if (req.body.assignedTo === undefined && task.assignedTo) {
      payload.assignedTo = task.assignedTo;
    }

    task.set(payload);
    await task.save();
    await task.populate(populateOptions);

    await logActivity({
      userId: req.user.id,
      action: "UPDATE_TASK",
      task,
      metadata: req.body,
    });

    if (
      req.body.assignedTo &&
      req.body.assignedTo.toString() !== previousAssignee
    ) {
      await notifyTaskAssigned(task, req.body.assignedTo);
      await logActivity({
        userId: req.user.id,
        action: "ASSIGN_TASK",
        task,
        metadata: { assignedTo: req.body.assignedTo },
      });
    }

    if (task.status === "completed" && previousStatus !== "completed") {
      await notifyTaskCompleted(task);
      await logActivity({
        userId: req.user.id,
        action: "COMPLETE_TASK",
        task,
      });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      deletedAt: null,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const isSuperAdmin = req.user?.role === "superadmin";
    const isAdmin = req.user?.role === "admin";
    const authenticatedUserId = getAuthenticatedUserId(req.user);
    const isOwner = authenticatedUserId && task.createdBy?.toString() === authenticatedUserId;
    const isAssignee = authenticatedUserId && task.assignedTo?.toString() === authenticatedUserId;
    const canModify = isSuperAdmin || isAdmin || isOwner || isAssignee;

    if (!canModify) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    task.deletedAt = new Date();
    await task.save();

    await logActivity({
      userId: req.user.id,
      action: "DELETE_TASK",
      task,
    });

    res.status(200).json({
      success: true,
      message: "Task soft deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  getOverdueTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
