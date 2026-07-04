
const Task = require("../models/task");

const isOwner = require("../middleware/auth.isOwner");

const createTask = async (req, res) => {
  try {
    console.log(req.user.id);
    const task = new Task({
      ...req.body,
      owner: req.user.id,
      
    });

    await task.save();

    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
// const getTasks = async (req, res) => {
//   try {
//     const tasks = await Task.find();

//     res.status(200).json({
//       success: true,
//       count: tasks.length,
//       data: tasks,
//     });
//     console.log(req.user);
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };
const getTasks = async (req, res) => {
  try {
    const isEmployee = req.user.role === "employee";

    let tasks;

    if (isEmployee) {
      tasks = await Task.find({
        owner: req.user.id,
      });
    } else {
      tasks = await Task.find();
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateTask = async (req, res) => {
  try {
    // Normalize enum fields so that they are always stored in lowercase, regardless of how the client sends them.
    //  This ensures consistency in the database and avoids issues with case sensitivity when querying or filtering tasks based on these fields.
    if (req.body.status) {
      req.body.status = req.body.status.toLowerCase();
    }

    if (req.body.priority) {
      req.body.priority = req.body.priority.toLowerCase();
    }

    // Find the task
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Apply updates correctly
    task.set(req.body);

    // Save changes
    await task.save();

    res.status(200).json({
      success: true,
      data: task,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// const getTasks = async (req, res) => {};

// const getTaskById = async (req, res) => {};

// const updateTask = async (req, res) => {};

// const deleteTask = async (req, res) => {};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};