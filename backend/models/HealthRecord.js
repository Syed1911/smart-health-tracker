const mongoose = require("mongoose");

/**
 * Health Record Schema — extended with water, BMI, mood, weight/height
 */
const healthSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* Original fields (preserved) */
    calories: {
      type: Number,
      default: 0,
    },

    sleepHours: {
      type: Number,
      default: 0,
    },

    steps: {
      type: Number,
      default: 0,
    },

    /* Extended fields */
    waterIntake: {
      type: Number,
      default: 0, // liters
    },

    weight: {
      type: Number,
      default: null, // kg
    },

    height: {
      type: Number,
      default: null, // cm
    },

    bmi: {
      type: Number,
      default: null,
    },

    /* Mood: 1-5 scale */
    mood: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    /* Record date (defaults to today) */
    date: {
      type: Date,
      default: () => new Date().setHours(0, 0, 0, 0),
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("HealthRecord", healthSchema);