const express = require("express");
const Listing = require("../models/Listing");
const User = require("../models/User");
const { requireAuth, requireTier } = require("../middleware/auth");

const router = express.Router();

// ---- List + search listings in the user's neighborhood ----
router.get("/listings", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to see the marketplace." });
  }

  const { q, category, minPrice, maxPrice } = req.query;
  const filter = { neighborhood: user.neighborhood, status: "active" };

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
    ];
  }
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = parseFloat(minPrice);
    if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
  }

  const listings = await Listing.find(filter)
    .sort({ createdAt: -1 })
    .populate("seller", "fullName avatarUrl verificationTier")
    .limit(50);

  res.json({ listings });
});

router.get("/listings/:id", requireAuth, async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate("seller", "fullName avatarUrl");
  if (!listing) return res.status(404).json({ error: "Listing not found." });
  res.json({ listing });
});

// ---- Create a listing (requires tier 1+) ----
router.post("/listings", requireAuth, requireTier(1), async (req, res) => {
  const { title, description, price, category, condition, imageUrls } = req.body;
  if (!title || !description || price === undefined) {
    return res.status(400).json({ error: "title, description, and price are required." });
  }

  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to list an item." });
  }

  const listing = await Listing.create({
    seller: req.userId,
    neighborhood: user.neighborhood,
    title,
    description,
    price,
    category: category || "Other",
    condition: condition || "good",
    imageUrls: imageUrls || [],
  });

  res.status(201).json({ listing });
});

// ---- Update / mark sold ----
router.patch("/listings/:id", requireAuth, async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found." });
  if (String(listing.seller) !== String(req.userId)) {
    return res.status(403).json({ error: "You can only edit your own listings." });
  }

  const { title, description, price, status } = req.body;
  if (title !== undefined) listing.title = title;
  if (description !== undefined) listing.description = description;
  if (price !== undefined) listing.price = price;
  if (status !== undefined) listing.status = status;

  await listing.save();
  res.json({ listing });
});

module.exports = router;
