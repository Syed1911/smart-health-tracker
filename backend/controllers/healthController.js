const HealthRecord = require("../models/HealthRecord");
const User = require("../models/User");

/* ─────────────────────────────────────────────
   ADD HEALTH RECORD
───────────────────────────────────────────── */
exports.addHealthRecord = async (req, res) => {
  try {
    const { calories, sleepHours, steps, waterIntake, weight, height, bmi, mood } = req.body;

    const record = await HealthRecord.create({
      userId: req.user.id,
      calories: calories || 0,
      sleepHours: sleepHours || 0,
      steps: steps || 0,
      waterIntake: waterIntake || 0,
      weight: weight || null,
      height: height || null,
      bmi: bmi || null,
      mood: mood || null,
    });

    // Recalculate health score after adding a record
    await updateHealthScore(req.user.id);

    res.status(201).json({ message: "Health record saved", record });
  } catch (error) {
    console.error("Add health record error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   GET ALL HEALTH RECORDS
───────────────────────────────────────────── */
exports.getHealthRecords = async (req, res) => {
  try {
    const records = await HealthRecord.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json(records);
  } catch (error) {
    console.error("Get health records error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   DELETE HEALTH RECORD
───────────────────────────────────────────── */
exports.deleteHealthRecord = async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id, // ensure ownership
    });

    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    res.status(200).json({ message: "Record deleted" });
  } catch (error) {
    console.error("Delete health record error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   WEEKLY ANALYTICS — last 7 days aggregated
───────────────────────────────────────────── */
exports.getWeeklyAnalytics = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const records = await HealthRecord.find({
      userId: req.user.id,
      createdAt: { $gte: sevenDaysAgo },
    }).sort({ createdAt: 1 });

    res.status(200).json(records);
  } catch (error) {
    console.error("Weekly analytics error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   MONTHLY ANALYTICS — last 30 days aggregated
───────────────────────────────────────────── */
exports.getMonthlyAnalytics = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const records = await HealthRecord.find({
      userId: req.user.id,
      createdAt: { $gte: thirtyDaysAgo },
    }).sort({ createdAt: 1 });

    res.status(200).json(records);
  } catch (error) {
    console.error("Monthly analytics error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ─────────────────────────────────────────────
   HEALTH SCORE CALCULATOR (internal helper)
   Score based on: steps, sleep, calories, water
───────────────────────────────────────────── */
async function updateHealthScore(userId) {
  try {
    const recent = await HealthRecord.find({ userId })
      .sort({ createdAt: -1 })
      .limit(7);

    if (!recent.length) return;

    const avg = (field) =>
      recent.reduce((sum, r) => sum + (r[field] || 0), 0) / recent.length;

    const avgSteps = avg("steps");
    const avgSleep = avg("sleepHours");
    const avgCalories = avg("calories");
    const avgWater = avg("waterIntake");

    // Scoring rubric (max 100 points)
    let score = 0;
    if (avgSteps >= 10000) score += 30;
    else if (avgSteps >= 5000) score += 15;
    else score += 5;

    if (avgSleep >= 7 && avgSleep <= 9) score += 25;
    else if (avgSleep >= 6) score += 12;
    else score += 3;

    if (avgCalories >= 1500 && avgCalories <= 2500) score += 25;
    else if (avgCalories > 0) score += 10;

    if (avgWater >= 3) score += 20;
    else if (avgWater >= 1.5) score += 10;

    await User.findByIdAndUpdate(userId, {
      healthScore: Math.min(score, 100),
    });
  } catch (err) {
    console.error("Health score update error:", err);
  }
}