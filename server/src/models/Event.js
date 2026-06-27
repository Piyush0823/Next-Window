const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    neighborhood: { type: mongoose.Schema.Types.ObjectId, ref: "Neighborhood", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, default: "" },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date },
    isOfficial: { type: Boolean, default: false },
    rsvps: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        status: { type: String, enum: ["going", "interested", "not_going"], default: "going" },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
