const express = require("express");
const router = express.Router();

const {
  getUserStats,
  getOverdueStats,
  getUserTaskStats,
  getMostProductiveUsers,
  getTasksByUser,
} = require("../controllers/dashboard.controller");

const auth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/auth.roles");

router.get("/stats", auth, getUserStats);

router.get("/overdue", auth, getOverdueStats);

router.get(
  "/users",
  auth,
  allowRoles("superadmin"),
  getUserTaskStats
);

router.get(
  "/users/:userId/tasks",
  auth,
  allowRoles("admin", "superadmin"),
  getTasksByUser
);

router.get(
  "/productive",
  auth,
  allowRoles("admin", "superadmin"),
  getMostProductiveUsers
);

module.exports = router;
