const Task = require("../models/task");
const User = require("../models/user");
const {
  buildTaskFilter,
  getUserTeamIds,
  isAdminRole,
} = require("../utils/taskAccess");

const getUserStats = async (req, res) => {
  try {
    const userId = req.query.userId || req.user.id;

    if (
      userId !== req.user.id &&
      !isAdminRole(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const baseFilter = { deletedAt: null };

    if (req.user.role === "employee" && userId === req.user.id) {
      const teamIds = await getUserTeamIds(req.user.id);
      baseFilter.team = { $in: teamIds };
      baseFilter.$or = [
        { assignedTo: req.user.id },
        { createdBy: req.user.id },
      ];
    } else if (req.user.role === "employee") {
      return res.status(403).json({ success: false, message: "Forbidden" });
    } else {
      baseFilter.$or = [{ assignedTo: userId }, { createdBy: userId }];
    }

    const [totalTasks, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(baseFilter),
      Task.countDocuments({ ...baseFilter, status: "pending" }),
      Task.countDocuments({ ...baseFilter, status: "in_progress" }),
      Task.countDocuments({ ...baseFilter, status: "completed" }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalTasks,
        pending,
        inProgress,
        completed,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getOverdueStats = async (req, res) => {
  try {
    const filter = await buildTaskFilter(req.user, { overdue: "true" });
    const count = await Task.countDocuments(filter);

    const topOverdueTasks = await Task.find(filter)
      .select("title priority dueDate status assignedTo createdBy")
      .populate([
        { path: "assignedTo", select: "name email" },
        { path: "createdBy", select: "name email" },
      ])
      .sort({ priority: -1, dueDate: 1 })
      .limit(10)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        overdue: count,
        topOverdueTasks,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getUserTaskStats = async (req, res) => {
  try {
    const tasks = await Task.find({ deletedAt: null })
      .select("assignedTo createdBy")
      .lean();

    const taskCountByUser = new Map();

    tasks.forEach((task) => {
      const involvedUserIds = [task.assignedTo, task.createdBy]
        .filter(Boolean)
        .map((id) => id.toString());

      const uniqueUserIds = [...new Set(involvedUserIds)];

      uniqueUserIds.forEach((userId) => {
        taskCountByUser.set(
          userId,
          (taskCountByUser.get(userId) || 0) + 1
        );
      });
    });

    const userIds = [...taskCountByUser.keys()];

    if (userIds.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    const users = await User.find({ _id: { $in: userIds } })
      .select("name")
      .lean();

    const stats = users
      .map((user) => ({
        user: user.name,
        userId: user._id,
        tasks: taskCountByUser.get(user._id.toString()) || 0,
      }))
      .sort((a, b) => b.tasks - a.tasks);

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMostProductiveUsers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;

    const stats = await Task.aggregate([
      {
        $match: {
          deletedAt: null,
          status: "completed",
        },
      },
      {
        $group: {
          _id: "$assignedTo",
          completedTasks: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          user: { $ifNull: ["$user.name", "Unknown"] },
          userId: "$_id",
          completedTasks: 1,
        },
      },
      { $sort: { completedTasks: -1 } },
      { $limit: limit },
    ]);

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTasksByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user.role === "employee" && req.user.id !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const user = await User.findById(userId).select("name email role");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const tasks = await Task.find({
      deletedAt: null,
      $or: [{ assignedTo: userId }, { createdBy: userId }],
    })
      .populate([
        { path: "createdBy", select: "name email" },
        { path: "assignedTo", select: "name email" },
        { path: "team", select: "name" },
      ])
      .sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      user: user.name,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserStats,
  getOverdueStats,
  getUserTaskStats,
  getMostProductiveUsers,
  getTasksByUser,
};
