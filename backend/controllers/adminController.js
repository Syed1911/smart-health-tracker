const User = require("../models/User");
const HealthRecord = require("../models/HealthRecord");
const Workout = require("../models/Workout");
const Goal = require("../models/Goal");

/* ADMIN DASHBOARD STATS */
exports.getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalRecords = await HealthRecord.countDocuments();
    const totalWorkouts = await Workout.countDocuments();
    const totalGoals = await Goal.countDocuments();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const newUsersThisWeek = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
    res.status(200).json({ totalUsers, totalRecords, totalWorkouts, totalGoals, newUsersThisWeek });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* GET ALL USERS */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password -resetPasswordToken -resetPasswordExpires").sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* DELETE USER */
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (userId === req.user.id) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }
    await User.findByIdAndDelete(userId);
    await HealthRecord.deleteMany({ userId });
    await Workout.deleteMany({ userId });
    await Goal.deleteMany({ userId });
    res.status(200).json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* GET ALL HEALTH RECORDS */
exports.getAllHealthRecords = async (req, res) => {
  try {
    const records = await HealthRecord.find({}).populate("userId", "username email").sort({ createdAt: -1 }).limit(100);
    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* TOGGLE USER ROLE */
exports.toggleAdminRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.role = user.role === "admin" ? "user" : "admin";
    await user.save();
    res.status(200).json({ message: `Role updated to ${user.role}`, role: user.role });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
