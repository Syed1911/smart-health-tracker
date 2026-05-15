const mongoose = require("mongoose");

/**
 * Workout Schema — logs exercise sessions with duration and calories
 */
const workoutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* Workout type */
    type: {
      type: String,
      enum: [
        "cardio",
        "strength",
        "yoga",
        "hiit",
        "cycling",
        "swimming",
        "running",
        "walking",
        "other",
      ],
      required: true,
    },

    /* Duration in minutes */
    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    /* Calories burned */
    caloriesBurned: {
      type: Number,
      default: 0,
    },

    /* Optional notes */
    notes: {
      type: String,
      default: "",
    },

    /* Intensity: low / medium / high */
    intensity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    /* Workout date */
    date: {
      type: Date,
      default: () => new Date().setHours(0, 0, 0, 0),
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Workout", workoutSchema);
