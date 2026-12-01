// Shared helpers for the Cloudflare Pages Functions.
// The D1 database must be bound to the Pages project under the name "DB".

export const SIDES = ['nha-gai', 'nha-trai'];

let schemaReady = false;

export async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS rsvp (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT NOT NULL,
      side TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      attend INTEGER NOT NULL,
      guests INTEGER NOT NULL DEFAULT 0,
      note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS wishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      side TEXT NOT NULL,
      name TEXT NOT NULL,
      message TEXT NOT NULL,
      hidden INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      hearts INTEGER NOT NULL DEFAULT 0
    )`),
  ]);
  // tables created before hearts existed: add the column once (fails harmlessly if it is already there)
  try {
    await db.prepare('ALTER TABLE wishes ADD COLUMN hearts INTEGER NOT NULL DEFAULT 0').run();
  } catch {}
  schemaReady = true;
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export function clean(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function noDb() {
  return json({ error: 'Chưa nối cơ sở dữ liệu (thiếu binding DB).' }, 500);
}
