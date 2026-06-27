const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Copy server/.env.example to server/.env and fill it in.");
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected:", mongoose.connection.host);
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    console.error("");
    console.error("Common fixes:");
    console.error("  - Is MongoDB actually running locally? (run `mongod` or use MongoDB Atlas)");
    console.error("  - Is MONGODB_URI in server/.env correct?");
    console.error("  - If using Atlas, did you whitelist your IP address (0.0.0.0/0 for testing)?");
    process.exit(1);
  }
}

module.exports = connectDB;
