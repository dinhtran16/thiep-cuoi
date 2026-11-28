import { ensureSchema, json, readJson, noDb } from '../../../lib/db.js';

// POST /api/admin/wishes {id, hidden} -> hide or show one wish on the invitation
export async function onRequestPost({ request, env }) {
  if (!env.DB) return noDb();
  const body = await readJson(request);
  const id = parseInt(body && body.id, 10);
  if (!id) return json({ error: 'Thiếu id' }, 400);
  await ensureSchema(env.DB);
  await env.DB.prepare('UPDATE wishes SET hidden = ? WHERE id = ?').bind(body.hidden ? 1 : 0, id).run();
  return json({ ok: true });
}
