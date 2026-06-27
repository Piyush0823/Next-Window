const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    neighborhood: { type: mongoose.Schema.Types.ObjectId, ref: "Neighborhood", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, default: "Other" },
    condition: {
      type: String,
      enum: ["new", "like_new", "good", "fair", "for_parts"],
      default: "good",
    },
    imageUrls: [{ type: String }],
    status: { type: String, enum: ["active", "sold", "removed"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Listing", listingSchema);
