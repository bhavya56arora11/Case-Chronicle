const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  displayName: { type: String, default: null },
  lastLoginAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  profile: {
    avatarUrl: { type: String, default: null },
    bio: { type: String, default: "" },
    location: { type: String, default: "" },
    gender: { type: String, enum: ["male", "female", "other", "prefer-not-to-say"], default: "prefer-not-to-say" }
  },
  stats: {
    casesSolved: { type: Number, default: 0 },
    casesAttempted: { type: Number, default: 0 },
    totalScore: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    solveRate: { type: Number, default: 0 }
  },
  preferences: {
    theme: { type: String, enum: ["light", "dark"], default: "dark" },
    notifications: { type: Boolean, default: true }
  }
});

module.exports = mongoose.model("User", UserSchema);