const mongoose = require("mongoose");
const { Schema } = mongoose;

const SolutionSchema = new Schema({
  caseId: { type: String, required: true, unique: true, index: true },
  culpritId: { type: String, required: true },
  accomplices: [{ type: String }],
  motive: { type: String, required: true },
  method: { type: String }, 
  requiredEvidence: [{ type: String }],
  keyConnections: [
    {
      from: String,
      to: String,
      significance: String,
    },
  ],
  perfectSolutionScore: { type: Number, default: 1000 },
  minEvidenceForPartialCredit: { type: Number, default: 3 },
  successMessage: { type: String },
  failureHint: { type: String },
  fullExplanation: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Solution", SolutionSchema);