const Task = require("../models/task");

const isOwner = async (req, res, next) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        return res.status(404).json({
            message: "Task not found",
        });
    }

    if (task.owner.toString() !== req.user.id) {
        return res.status(403).json({
            message: "Not the owner",
        });
    }

    req.task = task;

    next();
};

module.exports = isOwner;