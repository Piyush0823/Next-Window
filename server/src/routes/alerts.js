const express = require("express");
const Alert = require("../models/Alert");
const User = require("../models/User");
const { requireAuth, requireTier } = require("../middleware/auth");

const router = express.Router();

router.get("/alerts", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to see alerts." });
  }

  const alerts = await Alert.find({
    neighborhood: user.neighborhood,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  })
    .sort({ severity: -1, createdAt: -1 })
    .populate("author", "fullName");

  res.json({ alerts });
});

// Only tier 2+ (verified residents) and admins can post safety alerts —
// this is the single biggest abuse-prevention rule in the whole app.
router.post("/alerts", requireAuth, requireTier(2), async (req, res) => {
  const { category, severity, title, body, expiresAt } = req.body;
  if (!title || !body) return res.status(400).json({ error: "title and body are required." });

  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to post an alert." });
  }

  const alert = await Alert.create({
    author: req.userId,
    neighborhood: user.neighborhood,
    category: category || "other",
    severity: severity || "info",
    title,
    body,
    expiresAt: expiresAt || null,
  });

  res.status(201).json({ alert });
});

module.exports = router;
