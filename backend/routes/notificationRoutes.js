const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { getNotifications, markRead, markAllRead, deleteNotification, createNotification } = require("../controllers/notificationController");

router.get("/", authMiddleware, getNotifications);
router.post("/", authMiddleware, createNotification);
router.put("/:id/read", authMiddleware, markRead);
router.put("/read-all", authMiddleware, markAllRead);
router.delete("/:id", authMiddleware, deleteNotification);

module.exports = router;
