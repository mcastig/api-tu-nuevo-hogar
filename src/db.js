const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(process.env.DB_PATH || "appointments.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS appointments (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    phone          TEXT NOT NULL,
    condominium    TEXT NOT NULL DEFAULT 'I do not know',
    contact        TEXT NOT NULL CHECK (contact IN ('Phone', 'Whatsapp')),
    comment        TEXT DEFAULT 'No comment',
    accepted_terms INTEGER NOT NULL,
    created_at     TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);

module.exports = db;
