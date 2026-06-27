const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // hashed with bcrypt
    phone: { type: String },
    avatarUrl: { type: String, default: "" },

    // Verification tiers (same concept as the original plan, simplified):
    //  0 = unverified, 1 = address claimed, 2 = verified resident, 3 = admin
    verificationTier: { type: Number, default: 0, min: 0, max: 3 },

    // The neighborhood this user belongs to + their unit/flat number.
    // Kept simple: one user = one neighborhood for this MVP.
    neighborhood: { type: mongoose.Schema.Types.ObjectId, ref: "Neighborhood", default: null },
    unitNumber: { type: String, default: "" },

    // "resident" | "verified_resident" | "society_admin" | "platform_admin"
    role: { type: String, default: "resident" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
