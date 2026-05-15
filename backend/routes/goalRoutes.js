const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { createGoal, getGoals, updateGoalProgress, deleteGoal } = require("../controllers/goalController");

router.post("/", authMiddleware, createGoal);
router.get("/", authMiddleware, getGoals);
router.put("/:id", authMiddleware, updateGoalProgress);
router.delete("/:id", authMiddleware, deleteGoal);

module.exports = router;
