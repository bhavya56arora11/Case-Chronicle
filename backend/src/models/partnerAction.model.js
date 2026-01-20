  const mongoose = require("mongoose");
  const { Schema } = mongoose;

  const PartnerActionSchema = new Schema({
    runId: {
      type: Schema.Types.ObjectId,
      ref: "Progress",
      required: true,
      index: true,
    },
    actionType: {
      type: String,
      enum: ["hint", "offscreen_interrogation", "discovery", "note"],
      required: true,
    },
    text: { type: String }, 
    evidenceDiscovered: [{ evidenceId: String }],
    createdAt: { type: Date, default: Date.now },
    meta: { type: Schema.Types.Mixed },
  });

  module.exports = mongoose.model("PartnerAction", PartnerActionSchema);
