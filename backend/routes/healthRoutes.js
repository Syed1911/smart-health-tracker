const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  addHealthRecord,
  getHealthRecords,
  deleteHealthRecord,
  getWeeklyAnalytics,
  getMonthlyAnalytics,
} = require("../controllers/healthController");

router.post("/", authMiddleware, addHealthRecord);
router.get("/", authMiddleware, getHealthRecords);
router.delete("/:id", authMiddleware, deleteHealthRecord);
router.get("/analytics/weekly", authMiddleware, getWeeklyAnalytics);
router.get("/analytics/monthly", authMiddleware, getMonthlyAnalytics);

module.exports = router;