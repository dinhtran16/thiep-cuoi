import { ensureSchema, json, noDb } from '../../../lib/db.js';

// GET /api/admin/data -> every RSVP and wish (including hidden wishes)
export async function onRequestGet({ env }) {
  if (!env.DB) return noDb();
  await ensureSchema(env.DB);
  const [rsvp, wishes] = await env.DB.batch([
    env.DB.prepare('SELECT id, side, name, phone, attend, guests, note, created_at, updated_at FROM rsvp ORDER BY id DESC'),
    env.DB.prepare('SELECT id, side, name, message, hidden, created_at FROM wishes ORDER BY id DESC'),
  ]);
  return json({ rsvp: rsvp.results, wishes: wishes.results });
}
