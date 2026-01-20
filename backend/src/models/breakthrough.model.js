const mongoose = require("mongoose");
const { Schema } = mongoose;

const BreakthroughSchema = new Schema({
  caseId: { type: String, required: true, index: true },
  id: { type: String, required: true },
  level: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String },
  requiredEvidence: [{ type: String }],
  requiredWitnesses: [{ type: String }],
  requiredConnections: [
    {
      from: String,
      to: String,
    },
  ],
  optionalEvidence: [{ type: String }],
  autoUnlock: { type: Boolean, default: true },
  unlocks: {
    level: { type: Number },
    witnesses: [{ type: String }],
    evidence: [{ type: String }],
    locations: [{ type: String }],
  },
  revealMessage: { type: String },

  createdAt: { type: Date, default: Date.now },
});

BreakthroughSchema.index({ caseId: 1, id: 1 }, { unique: true });
BreakthroughSchema.index({ caseId: 1, level: 1 });

module.exports = mongoose.model("Breakthrough", BreakthroughSchema);