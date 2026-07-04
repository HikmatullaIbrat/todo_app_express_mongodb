const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  getOverdueTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/task.controller");

const auth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/auth.roles");

router.post(
  "/",
  auth,
  allowRoles("employee", "admin", "superadmin"),
  createTask
);

router.get("/", auth, getTasks);

router.get("/overdue", auth, getOverdueTasks);

router.get("/:id", auth, getTaskById);

router.patch(
  "/:id",
  auth,
  allowRoles("employee", "admin", "superadmin"),
  updateTask
);

router.put(
  "/:id",
  auth,
  allowRoles("employee", "admin", "superadmin"),
  updateTask
);

router.delete(
  "/:id",
  auth,
  allowRoles("employee", "admin", "superadmin"),
  deleteTask
);

module.exports = router;
