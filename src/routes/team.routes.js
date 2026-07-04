const express = require("express");
const router = express.Router();

const {
  createTeam,
  getTeams,
  getTeamById,
  updateTeam,
  addMember,
  removeMember,
  deleteTeam,
} = require("../controllers/team.controller");

const auth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/auth.roles");

router.post("/", auth, allowRoles("admin", "superadmin"), createTeam);

router.get("/", auth, getTeams);

router.get("/:id", auth, getTeamById);

router.patch("/:id", auth, allowRoles("admin", "superadmin"), updateTeam);

router.post(
  "/:id/members",
  auth,
  allowRoles("admin", "superadmin"),
  addMember
);

router.delete(
  "/:id/members/:userId",
  auth,
  allowRoles("admin", "superadmin"),
  removeMember
);

router.delete("/:id", auth, allowRoles("superadmin"), deleteTeam);

module.exports = router;
