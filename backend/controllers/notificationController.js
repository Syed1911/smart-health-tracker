const Notification = require("../models/Notification");

/* GET NOTIFICATIONS */
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* MARK AS READ */
exports.markRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true }
    );
    res.status(200).json({ message: "Marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* MARK ALL READ */
exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.status(200).json({ message: "All marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* DELETE NOTIFICATION */
exports.deleteNotification = async (req, res) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.status(200).json({ message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* CREATE NOTIFICATION (internal or from client) */
exports.createNotification = async (req, res) => {
  try {
    const { title, message, type, icon } = req.body;
    const notif = await Notification.create({
      userId: req.user.id,
      title,
      message,
      type: type || "info",
      icon: icon || "🔔",
    });
    res.status(201).json({ message: "Notification created", notif });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
