const mongoose = require("mongoose");
const { Schema } = mongoose;

const WitnessSchema = new Schema({
  caseId: { type: String, required: true, index: true },
  id: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String },
  personaPrompt: { type: String, required: true },
  truthProfile: {
    knowsAbout: [String],
    lying: { type: Boolean, default: false },
    willingToShare: {
      type: String,
      enum: ["cooperative", "reluctant", "hostile"],
      default: "cooperative",
    },
    emotionalState: {
      type: String,
      enum: ["calm", "nervous", "defensive", "aggressive"],
      default: "calm",
    },
    hasAlibi: { type: Boolean, default: true },
    alibiDetails: String,
  },
  requiredLevel: { type: Number, default: 1 },
  requiresBreakthrough: { type: String, default: null },
  requiresEvidence: [{ type: String }],
  requiresWitness: [{ type: String }],
  initialAvailability: { type: Boolean, default: true },
  relationships: [
    {
      witnessId: String,
      relationship: {
        type: String,
        enum: ["ally", "enemy", "neutral", "family", "colleague"],
      },
      notes: String,
    },
  ],
  suspicionLevel: {
    type: String,
    enum: ["none", "low", "medium", "high", "prime_suspect"],
    default: "medium",
  },
  meta: { type: Schema.Types.Mixed },
});

WitnessSchema.index({ caseId: 1, id: 1 }, { unique: true });
WitnessSchema.index({ caseId: 1, requiredLevel: 1 });

module.exports = mongoose.model("Witness", WitnessSchema);