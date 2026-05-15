const mongoose = require("mongoose");

/**
 * Notification Schema — real-time alerts, reminders, and achievements
 */
const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* Notification title */
    title: {
      type: String,
      required: true,
    },

    /* Notification message body */
    message: {
      type: String,
      required: true,
    },

    /* Type: reminder | achievement | alert | info */
    type: {
      type: String,
      enum: ["reminder", "achievement", "alert", "info"],
      default: "info",
    },

    /* Icon emoji for display */
    icon: {
      type: String,
      default: "🔔",
    },

    /* Read status */
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
