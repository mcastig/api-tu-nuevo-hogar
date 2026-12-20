const Database = require("better-sqlite3");

const dbPath = process.env.DB_PATH || "appointments.db";
const db = new Database(dbPath);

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
