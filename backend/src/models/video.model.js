const mongoose = require("mongoose");
const { Schema } = mongoose;

const VideoSchema = new Schema({
  runId: {
    type: Schema.Types.ObjectId,
    ref: "Progress",
    required: true,
    index: true,
  },
  transcriptId: {
    type: Schema.Types.ObjectId,
    ref: "Transcript",
    required: true,
  },
  requestedBy: { type: Schema.Types.ObjectId, ref: "User" },
  status: {
    type: String,
    enum: ["queued", "processing", "complete", "failed"],
    default: "queued",
  },
  provider: { type: String, enum: ["sora", "mock", "other"], default: "mock" },
  providerJobId: { type: String, default: null },
  resultUrl: { type: String, default: null },
  options: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
  error: { type: String, default: null },
});

module.exports = mongoose.model("Video", VideoSchema);