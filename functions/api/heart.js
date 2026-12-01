import { ensureSchema, json, readJson, noDb } from '../../lib/db.js';

// POST /api/heart {id, n}: adds n hearts (1-30, the page batches quick taps) to a visible wish
export async function onRequestPost({ request, env }) {
  if (!env.DB) return noDb();
  const body = await readJson(request);
  const id = parseInt(body && body.id, 10);
  const n = Math.min(30, Math.max(1, parseInt(body && body.n, 10) || 1));
  if (!id) return json({ error: 'Thiếu id' }, 400);
  await ensureSchema(env.DB);
  const row = await env.DB
    .prepare('UPDATE wishes SET hearts = hearts + ? WHERE id = ? AND hidden = 0 RETURNING hearts')
    .bind(n, id)
    .first();
  if (!row) return json({ error: 'Không tìm thấy lời chúc' }, 404);
  return json({ ok: true, hearts: row.hearts });
}
