const crypto = require("crypto");

function requireApiKey(req, res, next) {
  const expected = process.env.ADMIN_API_KEY;

  // If you forgot to set the password, it’s better to block everything than to leave it open
  if (!expected) {
    console.error("ADMIN_API_KEY is not configured");
    return res
      .status(500)
      .json({ ok: false, errors: ["Server misconfigured"] });
  }

  const provided = req.get("x-api-key") || "";

  // Timing-safe comparison (avoids "timing attacks")
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    return res.status(401).json({ ok: false, errors: ["Unauthorized"] });
  }

  next(); // The key is correct; proceed to the endpoint
}

module.exports = { requireApiKey };
