const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Neighborhood = require("../models/Neighborhood");
const { requireAuth } = require("../middleware/auth");
const { distanceKm } = require("../utils/distance");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { userId: user._id, verificationTier: user.verificationTier },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
}

function safeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    verificationTier: user.verificationTier,
    role: user.role,
    neighborhood: user.neighborhood,
    unitNumber: user.unitNumber,
  };
}

// ---- Sign up ----
router.post("/signup", async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: "fullName, email, and password are all required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: "An account with this email already exists. Try logging in." });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ fullName, email: email.toLowerCase(), password: hashed });

    const token = signToken(user);
    res.status(201).json({ token, user: safeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong creating your account." });
  }
});

// ---- Log in ----
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "No account found with that email." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    const token = signToken(user);
    res.json({ token, user: safeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong logging in." });
  }
});

// ---- Current user ----
router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).populate("neighborhood");
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ user: safeUser(user) });
});

// ---- Suggest neighborhoods near a lat/lng (used during onboarding) ----
router.get("/neighborhoods/nearby", requireAuth, async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  const radiusKm = parseFloat(req.query.radiusKm) || 2;

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: "lat and lng query params are required." });
  }

  const all = await Neighborhood.find();
  const nearby = all
    .map((n) => ({ ...n.toObject(), distanceKm: distanceKm(lat, lng, n.lat, n.lng) }))
    .filter((n) => n.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.json({ neighborhoods: nearby });
});

// ---- List all neighborhoods (simplest path for the demo: just pick one) ----
router.get("/neighborhoods", requireAuth, async (_req, res) => {
  const neighborhoods = await Neighborhood.find().sort({ name: 1 });
  res.json({ neighborhoods });
});

// ---- Claim an address: Tier 0 -> Tier 1, joins a neighborhood ----
router.post("/address/claim", requireAuth, async (req, res) => {
  const { neighborhoodId, unitNumber } = req.body;
  if (!neighborhoodId || !unitNumber) {
    return res.status(400).json({ error: "neighborhoodId and unitNumber are required." });
  }

  const neighborhood = await Neighborhood.findById(neighborhoodId);
  if (!neighborhood) return res.status(404).json({ error: "Neighborhood not found." });

  const user = await User.findByIdAndUpdate(
    req.userId,
    {
      neighborhood: neighborhoodId,
      unitNumber,
      verificationTier: Math.max(1, 0), // Tier 0 -> Tier 1 on claim
    },
    { new: true }
  );

  res.json({ user: safeUser(user) });
});

// ---- Simplified verification: a Tier 2+ neighbor vouches for this user ----
// (In the full plan this also supports document upload + admin review —
// kept to one path here to stay easy to test locally.)
router.post("/address/vouch", requireAuth, async (req, res) => {
  const { targetUserId } = req.body;

  const voucher = await User.findById(req.userId);
  if (!voucher || voucher.verificationTier < 2) {
    return res.status(403).json({ error: "Only verified residents (tier 2+) can vouch for neighbors." });
  }

  const target = await User.findById(targetUserId);
  if (!target) return res.status(404).json({ error: "User not found." });
  if (String(target.neighborhood) !== String(voucher.neighborhood)) {
    return res.status(403).json({ error: "You can only vouch for neighbors in your own neighborhood." });
  }

  target.verificationTier = 2;
  target.role = "verified_resident";
  await target.save();

  res.json({ user: safeUser(target) });
});

module.exports = router;
