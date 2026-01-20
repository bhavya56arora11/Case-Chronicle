const mongoose = require("mongoose");
const { Schema } = mongoose;

const MessageSchema = new Schema({
  from: {
    type: String,
    enum: ["user", "witness", "partner", "system"],
    required: true,
  },
  role: { type: String },
  text: { type: String, required: true },
  ts: { type: Date, default: Date.now },
  metadata: { type: Schema.Types.Mixed },
});

const TranscriptSchema = new Schema({
  progressId: {
    type: Schema.Types.ObjectId,
    ref: "Progress",
    required: true,
    index: true,
  },
  caseId: { type: String, required: true, index: true },
  interrogationId: { type: String, required: true },
  witnessId: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User" },

  assistantId: { type: String, required: false },
  threadId: { type: String, required: false },

  messages: [MessageSchema],
  summary: { type: String, default: null },
  videoRequested: { type: Boolean, default: false },
  videoStatus: {
    type: String,
    enum: ["queued", "processing", "complete", "failed", "none"],
    default: "none",
  },
  createdAt: { type: Date, default: Date.now },
});

TranscriptSchema.index({ progressId: 1, interrogationId: 1 }, { unique: true });

module.exports = mongoose.model("Transcript", TranscriptSchema);
