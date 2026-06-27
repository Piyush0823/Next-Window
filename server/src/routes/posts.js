const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");
const { requireAuth, requireTier } = require("../middleware/auth");

const router = express.Router();

// ---- List posts for the logged-in user's neighborhood ----
router.get("/posts", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to see the feed." });
  }

  const posts = await Post.find({ neighborhood: user.neighborhood })
    .sort({ createdAt: -1 })
    .populate("author", "fullName avatarUrl verificationTier")
    .populate("comments.author", "fullName avatarUrl")
    .limit(50);

  res.json({ posts });
});

// ---- Create a post (requires tier 1+, i.e. address claimed) ----
router.post("/posts", requireAuth, requireTier(1), async (req, res) => {
  const { title, body, type, imageUrls } = req.body;
  if (!body) return res.status(400).json({ error: "Post body is required." });

  const user = await User.findById(req.userId);
  if (!user.neighborhood) {
    return res.status(400).json({ error: "Join a neighborhood first to post." });
  }

  const post = await Post.create({
    author: req.userId,
    neighborhood: user.neighborhood,
    type: type || "general",
    title: title || "",
    body,
    imageUrls: imageUrls || [],
  });

  const populated = await post.populate("author", "fullName avatarUrl verificationTier");
  res.status(201).json({ post: populated });
});

// ---- Add a comment ----
router.post("/posts/:postId/comments", requireAuth, requireTier(1), async (req, res) => {
  const { body } = req.body;
  if (!body) return res.status(400).json({ error: "Comment body is required." });

  const post = await Post.findById(req.params.postId);
  if (!post) return res.status(404).json({ error: "Post not found." });

  post.comments.push({ author: req.userId, body });
  await post.save();

  const populated = await post.populate("comments.author", "fullName avatarUrl");
  res.status(201).json({ comments: populated.comments });
});

// ---- Toggle a like on a post ----
router.post("/posts/:postId/like", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) return res.status(404).json({ error: "Post not found." });

  const alreadyLiked = post.likedBy.some((id) => String(id) === String(req.userId));
  if (alreadyLiked) {
    post.likedBy = post.likedBy.filter((id) => String(id) !== String(req.userId));
  } else {
    post.likedBy.push(req.userId);
  }
  await post.save();

  res.json({ likeCount: post.likedBy.length, liked: !alreadyLiked });
});

module.exports = router;
