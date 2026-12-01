import { SIDES, ensureSchema, json, clean, readJson, noDb } from '../../lib/db.js';

// GET /api/wishes?side=nha-gai  -> visible wishes for that invitation, newest first
export async function onRequestGet({ request, env }) {
  if (!env.DB) return noDb();
  const side = new URL(request.url).searchParams.get('side');
  if (!SIDES.includes(side)) return json({ error: 'side không hợp lệ' }, 400);
  await ensureSchema(env.DB);
  const { results } = await env.DB
    .prepare('SELECT id, name, message, hearts, created_at FROM wishes WHERE side = ? AND hidden = 0 ORDER BY id DESC LIMIT 200')
    .bind(side)
    .all();
  return json({ wishes: results });
}

// POST /api/wishes {side, name, message, website}
export async function onRequestPost({ request, env }) {
  if (!env.DB) return noDb();
  const body = await readJson(request);
  if (!body) return json({ error: 'Dữ liệu không hợp lệ' }, 400);
  if (body.website) return json({ ok: true }); // honeypot: bots fill every field
  const side = body.side;
  const name = clean(body.name, 80);
  const message = clean(body.message, 2000);
  if (!SIDES.includes(side) || !name || !message) return json({ error: 'Thiếu tên hoặc lời chúc' }, 400);
  await ensureSchema(env.DB);
  const row = await env.DB
    .prepare('INSERT INTO wishes (side, name, message, created_at) VALUES (?, ?, ?, ?) RETURNING id')
    .bind(side, name, message, new Date().toISOString())
    .first();
  return json({ ok: true, id: row.id }, 201);
}
