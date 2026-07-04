const Team = require("../models/team");
const User = require("../models/user");
const { notifyTeamMembers } = require("../utils/notificationService");

const createTeam = async (req, res) => {
  try {
    const { name, memberIds: selectedMemberIds, members, teamLeaderId, teamLeader, status } = req.body;
    const leaderId = teamLeaderId || teamLeader || null;
    const selectedMembers = Array.isArray(selectedMemberIds)
      ? selectedMemberIds
      : Array.isArray(members)
        ? members
        : [];
    const memberIds = leaderId && !selectedMembers.includes(leaderId)
      ? [...selectedMembers, leaderId]
      : selectedMembers;

    const team = await Team.create({
      name,
      members: memberIds,
      teamLeader: leaderId,
      status: status || "active",
      createdBy: req.user.id,
    });

    await team.populate([
      { path: "members", select: "name email role" },
      { path: "teamLeader", select: "name email role" },
      { path: "createdBy", select: "name email" },
    ]);

    await notifyTeamMembers(team, team.members);

    res.status(201).json({ success: true, data: team });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getTeams = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "employee") {
      filter = { members: req.user.id };
    }

    const teams = await Team.find(filter)
      .populate("members", "name email role")
      .populate("teamLeader", "name email role")
      .populate("createdBy", "name email")
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate("members", "name email role")
      .populate("teamLeader", "name email role")
      .populate("createdBy", "name email");

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    if (
      req.user.role === "employee" &&
      !team.members.some((m) => m._id.toString() === req.user.id)
    ) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    res.status(200).json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    const { teamLeaderId, teamLeader, memberIds: selectedMemberIds, members, status } = req.body;
    const leaderId = teamLeaderId || teamLeader || null;
    const selectedMembers = Array.isArray(selectedMemberIds)
      ? selectedMemberIds
      : Array.isArray(members)
        ? members
        : team.members;
    const memberIds = leaderId && !selectedMembers.includes(leaderId)
      ? [...selectedMembers, leaderId]
      : selectedMembers;

    team.set({
      ...req.body,
      members: memberIds,
      teamLeader: leaderId,
      status: status || team.status || "active",
    });
    await team.save();
    await team.populate([
      { path: "members", select: "name email role" },
      { path: "teamLeader", select: "name email role" },
      { path: "createdBy", select: "name email" },
    ]);

    await notifyTeamMembers(team, team.members);

    res.status(200).json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!team.members.includes(userId)) {
      team.members.push(userId);
      await team.save();
    }

    await team.populate("members", "name email role");

    res.status(200).json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeMember = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    team.members = team.members.filter(
      (memberId) => memberId.toString() !== req.params.userId
    );
    await team.save();
    await team.populate("members", "name email role");

    res.status(200).json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Team deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTeam,
  getTeams,
  getTeamById,
  updateTeam,
  addMember,
  removeMember,
  deleteTeam,
};
