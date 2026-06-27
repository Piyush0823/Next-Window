const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    neighborhood: { type: mongoose.Schema.Types.ObjectId, ref: "Neighborhood", required: true },
    type: {
      type: String,
      enum: ["general", "recommendation_request", "lost_and_found"],
      default: "general",
    },
    title: { type: String, default: "" },
    body: { type: String, required: true },
    imageUrls: [{ type: String }],

    comments: [commentSchema],

    // Simple reaction counters instead of a separate Reaction collection —
    // keeps this beginner-friendly. likedBy stores user IDs so we can
    // toggle a like on/off per user.
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
