const { rateLimit } = require("express-rate-limit");

// General limiter: protect all endpoints from excessive requests
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // fifteen minutes window
  limit: 100, // maximum 100 requests per IP in that window
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { ok: false, errors: ["Too many requests, try again later"] },
});

// Create appointment limiter: only for creating appointments
const createAppointmentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // sixty minutes window
  limit: 5, // maximum 5 appointments per IP per hour
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    ok: false,
    errors: ["Too many appointments submitted, try again later"],
  },
});

module.exports = { generalLimiter, createAppointmentLimiter };
