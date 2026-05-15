const Goal = require("../models/Goal");
const Notification = require("../models/Notification");

/* ─────────────────────────────────────────────
   CREATE GOAL
───────────────────────────────────────────── */
exports.createGoal = async (req, res) => {
  try {
    const { type, target, unit, title } = req.body;

    if (!type || !target) {
      return res.status(400).json({ message: "Type and target are required" });
    }

    const goal = await Goal.create({
      userId: req.user.id,
      type,
      target,
      unit: unit || "",
      title: title || `${type} goal`,
    });

    res.status(201).json({ message: "Goal created", goal });
  } catch (error) {
    console.error("Create goal error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   GET ALL GOALS
───────────────────────────────────────────── */
exports.getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({
      userId: req.user.id,
      active: true,
    }).sort({ createdAt: -1 });

    res.status(200).json(goals);
  } catch (error) {
    console.error("Get goals error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   UPDATE GOAL PROGRESS
───────────────────────────────────────────── */
exports.updateGoalProgress = async (req, res) => {
  try {
    const { current } = req.body;
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) return res.status(404).json({ message: "Goal not found" });

    goal.current = current;

    // Mark complete if target reached
    const wasCompleted = goal.completed;
    goal.completed = current >= goal.target;

    // Increase streak on first completion
    if (!wasCompleted && goal.completed) {
      goal.streak += 1;

      // Create achievement notification
      await Notification.create({
        userId: req.user.id,
        title: "🏆 Goal Achieved!",
        message: `You completed your ${goal.type} goal: "${goal.title}"! Streak: ${goal.streak} days`,
        type: "achievement",
        icon: "🏆",
      });
    }

    await goal.save();

    res.status(200).json({ message: "Progress updated", goal });
  } catch (error) {
    console.error("Update goal progress error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   DELETE GOAL
───────────────────────────────────────────── */
exports.deleteGoal = async (req, res) => {
  try {
    await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.status(200).json({ message: "Goal deleted" });
  } catch (error) {
    console.error("Delete goal error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
