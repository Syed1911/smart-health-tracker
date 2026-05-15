const mongoose = require("mongoose");

/**
 * Extended User Schema with profile, health, streak, and admin fields
 */
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    /* Role: 'user' | 'admin' */
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    /* Profile */
    profileImage: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
    },

    age: {
      type: Number,
      default: null,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other", ""],
      default: "",
    },

    height: {
      type: Number,
      default: null, // cm
    },

    weight: {
      type: Number,
      default: null, // kg
    },

    /* Health Gamification */
    healthScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    streak: {
      type: Number,
      default: 0,
    },

    lastActive: {
      type: Date,
      default: null,
    },

    /* Multi-language preference */
    language: {
      type: String,
      default: "en",
    },

    /* Forgot Password */
    resetPasswordToken: {
      type: String,
      default: null,
    },

    resetPasswordExpires: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

module.exports = mongoose.model("User", userSchema);