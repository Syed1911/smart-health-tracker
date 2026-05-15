const Workout = require("../models/Workout");

/* Calories burned per minute estimates by workout type */
const CALORIES_PER_MIN = {
  cardio: 10,
  strength: 7,
  yoga: 4,
  hiit: 12,
  cycling: 9,
  swimming: 11,
  running: 11,
  walking: 5,
  other: 6,
};

/* ─────────────────────────────────────────────
   ADD WORKOUT
───────────────────────────────────────────── */
exports.addWorkout = async (req, res) => {
  try {
    const { type, duration, caloriesBurned, notes, intensity, date } = req.body;

    if (!type || !duration) {
      return res.status(400).json({ message: "Type and duration are required" });
    }

    // Auto-calculate calories if not provided
    const calories =
      caloriesBurned || Math.round((CALORIES_PER_MIN[type] || 6) * duration);

    const workout = await Workout.create({
      userId: req.user.id,
      type,
      duration,
      caloriesBurned: calories,
      notes: notes || "",
      intensity: intensity || "medium",
      date: date ? new Date(date) : new Date(),
    });

    res.status(201).json({ message: "Workout logged", workout });
  } catch (error) {
    console.error("Add workout error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   GET ALL WORKOUTS
───────────────────────────────────────────── */
exports.getWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({ userId: req.user.id })
      .sort({ date: -1 });

    res.status(200).json(workouts);
  } catch (error) {
    console.error("Get workouts error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   DELETE WORKOUT
───────────────────────────────────────────── */
exports.deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!workout) return res.status(404).json({ message: "Workout not found" });

    res.status(200).json({ message: "Workout deleted" });
  } catch (error) {
    console.error("Delete workout error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   WEEKLY WORKOUT ANALYTICS — last 7 days
───────────────────────────────────────────── */
exports.getWeeklyWorkouts = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const workouts = await Workout.find({
      userId: req.user.id,
      date: { $gte: sevenDaysAgo },
    }).sort({ date: 1 });

    res.status(200).json(workouts);
  } catch (error) {
    console.error("Weekly workouts error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
