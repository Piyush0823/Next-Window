const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    neighborhood: { type: mongoose.Schema.Types.ObjectId, ref: "Neighborhood", required: true },
    category: {
      type: String,
      enum: ["crime", "weather", "utility_outage", "emergency", "lost_pet", "other"],
      default: "other",
    },
    severity: { type: String, enum: ["info", "warning", "critical"], default: "info" },
    title: { type: String, required: true },
    body: { type: String, required: true },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);
