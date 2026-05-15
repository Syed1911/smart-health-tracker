const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { addWorkout, getWorkouts, deleteWorkout, getWeeklyWorkouts } = require("../controllers/workoutController");

router.post("/", authMiddleware, addWorkout);
router.get("/", authMiddleware, getWorkouts);
router.delete("/:id", authMiddleware, deleteWorkout);
router.get("/analytics/weekly", authMiddleware, getWeeklyWorkouts);

module.exports = router;
