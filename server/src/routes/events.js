const express = require("express");
const Event = require("../models/Event");
const User = require("../models/User");
const { requireAuth, requireTier } = require("../middleware/auth");

const router = express.Router();

router.get("/events", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to see events." });
  }

  const events = await Event.find({ neighborhood: user.neighborhood, startsAt: { $gte: new Date() } })
    .sort({ startsAt: 1 })
    .populate("organizer", "fullName");

  res.json({ events });
});

router.post("/events", requireAuth, requireTier(1), async (req, res) => {
  const { title, description, location, startsAt, endsAt } = req.body;
  if (!title || !description || !startsAt) {
    return res.status(400).json({ error: "title, description, and startsAt are required." });
  }

  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to create an event." });
  }

  const event = await Event.create({
    organizer: req.userId,
    neighborhood: user.neighborhood,
    title,
    description,
    location: location || "",
    startsAt,
    endsAt,
    isOfficial: user.role === "society_admin" || user.role === "platform_admin",
  });

  res.status(201).json({ event });
});

router.post("/events/:id/rsvp", requireAuth, async (req, res) => {
  const { status } = req.body; // going | interested | not_going
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ error: "Event not found." });

  const existing = event.rsvps.find((r) => String(r.user) === String(req.userId));
  if (existing) {
    existing.status = status;
  } else {
    event.rsvps.push({ user: req.userId, status });
  }
  await event.save();

  res.json({ rsvpCount: event.rsvps.filter((r) => r.status === "going").length });
});

module.exports = router;
