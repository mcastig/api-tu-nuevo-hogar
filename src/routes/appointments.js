const express = require("express");
const db = require("../db");
const { appointmentSchema } = require("../validators/appointment");
const { createAppointmentLimiter } = require("../middlewares/rateLimit");
const { requireApiKey } = require("../middlewares/requireApiKey");

const router = express.Router();

const insertAppointment = db.prepare(`
  INSERT INTO appointments (name, phone, condominium, contact, comment, accepted_terms)
  VALUES (?, ?, ?, ?, ?, 1)
`);

const listAppointments = db.prepare(`
  SELECT id, name, phone, condominium, contact, comment, created_at
  FROM appointments
  ORDER BY id DESC
  LIMIT ? OFFSET ?
`);

router.post("/", createAppointmentLimiter, (req, res) => {
  const parsed = appointmentSchema.safeParse(req.body);

  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => issue.message);
    return res.status(400).json({ ok: false, errors });
  }

  const { name, phone, condominium, contact, comment } = parsed.data;
  const result = insertAppointment.run(
    name,
    phone,
    condominium,
    contact,
    comment,
  );

  res.status(201).json({
    ok: true,
    id: result.lastInsertRowid,
    message: "Appointment created successfully",
  });
});

router.get("/", requireApiKey, (req, res) => {
  // Pagination: ?limit=20&offset=0
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const offset = Math.max(Number(req.query.offset) || 0, 0);

  const appointments = listAppointments.all(limit, offset);

  res.json({ ok: true, count: appointments.length, appointments });
});

module.exports = router;
