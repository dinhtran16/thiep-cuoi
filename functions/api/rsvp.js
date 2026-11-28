import { SIDES, ensureSchema, json, clean, readJson, noDb } from '../../lib/db.js';

// POST /api/rsvp {side, name, phone, attend, count, note, website, id?, token?}
// Sending back the id + token returned earlier updates that same answer
// (the page keeps them in the guest's browser so "Sửa lại thông tin" edits instead of duplicating).
export async function onRequestPost({ request, env }) {
  if (!env.DB) return noDb();
  const body = await readJson(request);
  if (!body) return json({ error: 'Dữ liệu không hợp lệ' }, 400);
  if (body.website) return json({ ok: true, id: 0, token: '' });

  const side = body.side;
  const name = clean(body.name, 80);
  if (!SIDES.includes(side) || !name) return json({ error: 'Thiếu họ tên' }, 400);
  const attend = body.attend ? 1 : 0;
  const guests = attend ? Math.min(20, Math.max(1, parseInt(body.count, 10) || 1)) : 0;
  const phone = clean(body.phone, 20);
  const note = clean(body.note, 300);
  const now = new Date().toISOString();

  await ensureSchema(env.DB);

  if (body.id && body.token) {
    const res = await env.DB
      .prepare('UPDATE rsvp SET name = ?, phone = ?, attend = ?, guests = ?, note = ?, updated_at = ? WHERE id = ? AND token = ? AND side = ?')
      .bind(name, phone, attend, guests, note, now, body.id, String(body.token), side)
      .run();
    if (res.meta && res.meta.changes > 0) return json({ ok: true, id: body.id, token: body.token });
  }

  const token = crypto.randomUUID();
  const row = await env.DB
    .prepare('INSERT INTO rsvp (token, side, name, phone, attend, guests, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id')
    .bind(token, side, name, phone, attend, guests, note, now, now)
    .first();
  return json({ ok: true, id: row.id, token }, 201);
}
