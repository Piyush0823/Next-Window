require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");
const listingRoutes = require("./routes/listings");
const eventRoutes = require("./routes/events");
const alertRoutes = require("./routes/alerts");
const uploadRoutes = require("./routes/upload");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());

// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api", postRoutes);
app.use("/api", listingRoutes);
app.use("/api", eventRoutes);
app.use("/api", alertRoutes);
app.use("/api", uploadRoutes);

// Friendly fallback for unmatched API routes
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// Catch-all error handler so the server never crashes silently
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Next Window API running on http://localhost:${PORT}`);
  });
});
