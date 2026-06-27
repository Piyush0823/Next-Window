const mongoose = require("mongoose");

const neighborhoodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, default: "" },
    // Plain lat/lng numbers — no PostGIS needed. Good enough for a simple
    // "is this nearby" radius check using the Haversine formula in
    // utils/distance.js. If you outgrow this, MongoDB also supports native
    // geospatial queries (2dsphere index) — see the commented note in
    // routes/neighborhoods.js for how to upgrade to that later.
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Neighborhood", neighborhoodSchema);
