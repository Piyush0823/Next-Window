const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid Authorization header. Please log in." });
  }

  const token = header.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    req.verificationTier = payload.verificationTier;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Session expired or invalid. Please log in again." });
  }
}

// Requires the logged-in user to be at least `minTier` (0-3).
function requireTier(minTier) {
  return (req, res, next) => {
    if (req.verificationTier < minTier) {
      return res.status(403).json({
        error: `This action requires verification level ${minTier} or higher. You are currently level ${req.verificationTier}.`,
      });
    }
    next();
  };
}

module.exports = { requireAuth, requireTier };
