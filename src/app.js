const express = require("express");
const cors = require("cors");
const appointmentsRouter = require("./routes/appointments");
const { generalLimiter } = require("./middlewares/rateLimit");

const app = express();

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS || "http://localhost:3000"
).split(",");

// Necessary if you are deploying behind a proxy (Render, Railway, etc.)
app.set("trust proxy", 1);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["POST"],
  }),
);
app.use(express.json({ limit: "10kb" })); // Rejects enormous bodies
app.use(generalLimiter);

app.get("/", (req, res) => {
  res.json({ message: "The API is working!" });
});

app.use("/api/appointments", appointmentsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, errors: ["Internal server error"] });
});

module.exports = app;
