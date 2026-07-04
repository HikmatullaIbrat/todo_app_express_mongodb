const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/task.controller");

const auth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/auth.roles");
const isOwner = require("../middleware/auth.isOwner");

// creation of task is only allowed for authenticated users with roles "employee", 
// "admin", or "superadmin"
router.post("/", 
  auth,
  allowRoles("employee", "admin", "superadmin"),
  createTask);

router.get("/", auth, getTasks);

router.get("/:id",auth,  getTaskById);

// patch means update only the fields that are provided in the request body, 
// while put means replace the entire resource with the new data provided in the request body.
//  In this case, we are using patch to update only the fields that are provided in the request body.
router.patch("/:id", 
  auth,
  // //isOwner, means that the user must be the owner of the task to update it
  // isOwner,
  allowRoles("employee", "admin", "superadmin"),
  updateTask);

router.put("/:id", auth,
  allowRoles("employee", "admin", "superadmin"),
  updateTask);

router.delete("/:id", auth,
    allowRoles("superadmin"),deleteTask);

module.exports = router;