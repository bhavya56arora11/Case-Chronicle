const mongoose = require("mongoose");
const { Schema } = mongoose;

const EvidenceSchema = new Schema({
  caseId: { type: String, required: true, index: true },
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  type: {
    type: String,
    enum: ["physical", "document", "report", "media", "testimony", "other"],
    default: "physical",
  },
  requiredLevel: { type: Number, default: 1 },
  requiresBreakthrough: { type: String, default: null },
  requiresWitness: [{ type: String }],
  requiresEvidence: [{ type: String }],
  media: [{ type: String }],
  location: { type: String },
  relatedTo: [{ type: String }],
  contradicts: [{ type: String }],
  sensitivity: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  },
  isRedHerring: { type: Boolean, default: false },
  misleadsToward: { type: String, default: null },
  significance: {
    type: String,
    enum: ["critical", "important", "supporting", "minor"],
    default: "supporting",
  },
  createdAt: { type: Date, default: Date.now },
});

EvidenceSchema.index({ caseId: 1, id: 1 }, { unique: true });
EvidenceSchema.index({ caseId: 1, requiredLevel: 1 });

module.exports = mongoose.model("Evidence", EvidenceSchema);