const mongoose = require("mongoose");
const { Schema } = mongoose;

const CaseSchema = new Schema({
  _id: { type: String },
  title: { type: String, required: true },
  description: { type: String },
  location: { type: String },
  date: { type: String },
  difficulty: {
    type: String,
    enum: ["beginner", "intermediate", "advanced", "expert"],
    default: "intermediate",
  },
  estimatedTimeMinutes: { type: Number, default: 60 },
  totalLevels: { type: Number, default: 5 },
  sensitivity: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  },
  tags: [{ type: String }], 
  
  // Theme configuration for case-specific styling
  theme: {
    primaryColor: { type: String, default: "#f59e0b" },
    accentColor: { type: String, default: "#ea580c" },
    era: { type: String, default: "Modern" },
    bgStyle: { type: String, default: "from-slate-950 via-slate-900 to-slate-950" },
  },
  
  // Visual assets
  thumbnail: { type: String }, // Case thumbnail for selection
  heroImage: { type: String }, // Hero image for case page
  
  timesPlayed: { type: Number, default: 0 },
  averageSolveTime: { type: Number, default: null },
  solveRate: { type: Number, default: 0 }, 
  meta: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

CaseSchema.index({ difficulty: 1 });
CaseSchema.index({ tags: 1 });

module.exports = mongoose.model("Case", CaseSchema);