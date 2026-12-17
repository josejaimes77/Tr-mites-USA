// Base de datos SQLite (bun:sqlite, sin dependencias).
// Tablas equivalentes a las del artefacto original (schema.ts / drizzle
// 0001–0005): cases, tramite_progress, tip_feedback.
// Única diferencia deliberada: cada fila lleva `device_id` (un UUID anónimo
// que genera la app en el teléfono) para separar los datos por aparato sin
// pedir cuentas ni datos personales. La app original guardaba todo en una
// sola instancia compartida; en un servidor público eso mezclaría los casos
// de todas las personas.
import { Database } from 'bun:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const DB_PATH =
  process.env.TRAMITES_DB || new URL('../data/tramites.db', import.meta.url).pathname;
mkdirSync(dirname(DB_PATH), { recursive: true });
export const db = new Database(DB_PATH, { create: true });

db.exec(`
CREATE TABLE IF NOT EXISTS tramite_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  checklist TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'no_empezado',
  target_date TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(device_id, slug)
);

CREATE TABLE IF NOT EXISTS cases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  urgency TEXT NOT NULL DEFAULT 'media',
  what_asked TEXT NOT NULL DEFAULT '',
  documents TEXT NOT NULL DEFAULT '[]',
  deadline_text TEXT NOT NULL DEFAULT '',
  deadline_date TEXT,
  where_to TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  steps TEXT NOT NULL DEFAULT '[]',
  steps_done TEXT NOT NULL DEFAULT '[]',
  questions TEXT NOT NULL DEFAULT '[]',
  unreadable TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pendiente',
  reminder_date TEXT,
  notes TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tip_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  tramite_slug TEXT NOT NULL DEFAULT '',
  logro INTEGER,
  rating INTEGER,
  message TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

export function rowToCase(r: any) {
  if (!r) return null;
  return {
    id: r.id,
    title: r.title,
    summary: r.summary,
    urgency: r.urgency,
    whatAsked: r.what_asked,
    documents: JSON.parse(r.documents || '[]'),
    deadlineText: r.deadline_text,
    deadlineDate: r.deadline_date,
    whereTo: r.where_to,
    phone: r.phone,
    steps: JSON.parse(r.steps || '[]'),
    stepsDone: JSON.parse(r.steps_done || '[]'),
    questions: JSON.parse(r.questions || '[]'),
    unreadable: r.unreadable,
    status: r.status,
    reminderDate: r.reminder_date,
    notes: r.notes,
    source: r.source,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function rowToProgress(r: any) {
  if (!r) return null;
  return {
    slug: r.slug,
    checklist: JSON.parse(r.checklist || '{}'),
    status: r.status,
    targetDate: r.target_date,
    notes: r.notes,
    updatedAt: r.updated_at,
  };
}
