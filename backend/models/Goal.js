const mongoose = require("mongoose");

/**
 * Goal Schema — tracks daily health goals per user
 */
const goalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* Goal type: calories / water / steps / sleep / workout */
    type: {
      type: String,
      enum: ["calories", "water", "steps", "sleep", "workout"],
      required: true,
    },

    /* Target value (e.g., 2000 calories, 3 liters, 10000 steps) */
    target: {
      type: Number,
      required: true,
    },

    /* Current progress */
    current: {
      type: Number,
      default: 0,
    },

    /* Unit label for display */
    unit: {
      type: String,
      default: "",
    },

    /* Goal title e.g. "Drink 3L of water" */
    title: {
      type: String,
      default: "",
    },

    /* Whether goal is completed for the day */
    completed: {
      type: Boolean,
      default: false,
    },

    /* Active / Inactive */
    active: {
      type: Boolean,
      default: true,
    },

    /* Goal date (for daily tracking) */
    date: {
      type: Date,
      default: () => new Date().setHours(0, 0, 0, 0),
    },

    /* Streak days achieved */
    streak: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Goal", goalSchema);
