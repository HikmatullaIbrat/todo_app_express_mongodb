const Task = require("../models/task");
const { canModifyTask } = require("../utils/taskAccess");

const isOwner = async (req, res, next) => {
  const task = await Task.findOne({
    _id: req.params.id,
    deletedAt: null,
  });

  if (!task) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  const canModify = await canModifyTask(req.user, task);
  if (!canModify) {
    return res.status(403).json({
      message: "Forbidden",
    });
  }

  req.task = task;
  next();
};

module.exports = isOwner;
