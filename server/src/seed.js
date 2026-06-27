require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Neighborhood = require("./models/Neighborhood");
const Post = require("./models/Post");
const Alert = require("./models/Alert");

async function seed() {
  await connectDB();

  console.log("Clearing existing demo data...");
  await Promise.all([User.deleteMany({}), Neighborhood.deleteMany({}), Post.deleteMany({}), Alert.deleteMany({})]);

  console.log("Creating demo neighborhood...");
  const neighborhood = await Neighborhood.create({
    name: "Green Meadows Apartments",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600041",
    lat: 13.0067,
    lng: 80.257,
  });

  console.log("Creating demo users...");
  const password = await bcrypt.hash("password123", 10);

  const admin = await User.create({
    fullName: "Lakshmi Narayanan (RWA Secretary)",
    email: "admin@example.com",
    password,
    verificationTier: 3,
    role: "society_admin",
    neighborhood: neighborhood._id,
    unitNumber: "Office",
  });

  const verifiedResident = await User.create({
    fullName: "Priya Sundaram",
    email: "priya@example.com",
    password,
    verificationTier: 2,
    role: "verified_resident",
    neighborhood: neighborhood._id,
    unitNumber: "B-204",
  });

  const newResident = await User.create({
    fullName: "Arjun Mehta",
    email: "arjun@example.com",
    password,
    verificationTier: 1,
    role: "resident",
    neighborhood: neighborhood._id,
    unitNumber: "A-101",
  });

  console.log("Creating a sample post...");
  await Post.create({
    author: verifiedResident._id,
    neighborhood: neighborhood._id,
    type: "general",
    title: "Welcome to Next Window!",
    body: "Excited to have this space for our community. Let's keep it friendly and helpful for everyone in Green Meadows.",
  });

  console.log("Creating a sample alert...");
  await Alert.create({
    author: admin._id,
    neighborhood: neighborhood._id,
    category: "utility_outage",
    severity: "warning",
    title: "Water supply maintenance tomorrow",
    body: "Tamil Nadu Water Board has scheduled maintenance from 10am-2pm tomorrow. Please store water in advance.",
    expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
  });

  console.log("");
  console.log("Seed complete! Log in with any of these (same password for all):");
  console.log("  admin@example.com   / password123  (society admin)");
  console.log("  priya@example.com   / password123  (verified resident)");
  console.log("  arjun@example.com   / password123  (claimed, not yet verified)");
  console.log("");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
