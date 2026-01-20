const mongoose = require("mongoose");
const { Schema } = mongoose; 

const ProgressSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  caseId: { type: String, required: true, index: true },
  runNumber: { type: Number, default: 1 },
  startTs: { type: Date, default: Date.now },
  endTs: { type: Date, default: null },
  currentLevel: { type: Number, default: 1 },
  maxLevel: { type: Number, default: 5 },
  completedLevels: [{ type: Number }],
  discoveries: [
    {
      evidenceId: String,
      discoveredAt: Date,
      discoveredBy: { type: String, enum: ["player", "partner", "auto"] },
      method: {
        type: String,
        enum: ["found", "deduced", "interrogation", "partner"],
      },
      location: String,
    },
  ],
  evidenceConnections: [
    {
      fromEvidenceId: String,
      toEvidenceId: String,
      connectionType: {
        type: String,
        enum: ["relates_to", "contradicts", "proves", "disproves"],
      },
      createdAt: { type: Date, default: Date.now },
      notes: String,
    },
  ],
  witnessesInterrogated: [
    {
      witnessId: String,
      interrogatedAt: Date,
      questionsAsked: { type: Number, default: 0 },
      evidencePresented: [String],
    },
  ],
  breakthroughs: [
    {
      breakthroughId: String,
      level: Number,
      title: String,
      achievedAt: Date,
    },
  ],
  hintsUsed: [
    {
      hintId: Schema.Types.ObjectId,
      ts: Date,
      cost: Number,
      context: String, 
    },
  ],
  partnerActions: [{ type: Schema.Types.ObjectId, ref: "PartnerAction" }],
  transcripts: [{ type: Schema.Types.ObjectId, ref: "Transcript" }],
  videoJobs: [{ type: Schema.Types.ObjectId, ref: "VideoJob" }],
  score: { type: Number, default: 1000 }, 
  baseScore: { type: Number, default: 1000 },
  penalties: [
    {
      reason: String,
      amount: Number,
      ts: Date,
    },
  ],
  notes: [
    {
      text: String,
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
      relatedEvidence: [String],
      relatedWitnesses: [String],
      isPinned: { type: Boolean, default: false },
    },
  ],
  status: {
    type: String,
    enum: ["active", "completed", "abandoned"],
    default: "active",
  },
  solutionSubmitted: { type: Boolean, default: false },
  solutionCorrect: { type: Boolean, default: false },
  submittedSolution: {
    culpritId: String,
    motive: String,
    evidence: [String],
    theory: String,
    submittedAt: Date,
  },
});

ProgressSchema.index({ userId: 1, caseId: 1 });
ProgressSchema.index({ status: 1 });

module.exports = mongoose.model("Progress", ProgressSchema);