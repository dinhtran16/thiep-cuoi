import { ensureSchema, noDb } from '../../../lib/db.js';

const SIDE_LABEL = { 'nha-gai': 'Nhà gái', 'nha-trai': 'Nhà trai' };

function cell(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function vnTime(iso) {
  // Show times in Vietnam time (UTC+7) for the spreadsheet.
  const d = new Date(new Date(iso).getTime() + 7 * 3600 * 1000);
  return d.toISOString().slice(0, 16).replace('T', ' ');
}

// GET /api/admin/export?side=nha-gai|nha-trai|all -> CSV that opens in Excel (UTF-8 with BOM)
export async function onRequestGet({ request, env }) {
  if (!env.DB) return noDb();
  const side = new URL(request.url).searchParams.get('side') || 'all';
  await ensureSchema(env.DB);
  const stmt = side === 'all'
    ? env.DB.prepare('SELECT * FROM rsvp ORDER BY side, id')
    : env.DB.prepare('SELECT * FROM rsvp WHERE side = ? ORDER BY id').bind(side);
  const { results } = await stmt.all();
  const rows = [['Bên', 'Họ tên', 'Số điện thoại', 'Tham dự', 'Số người', 'Lời nhắn', 'Gửi lúc', 'Sửa lần cuối']];
  for (const r of results) {
    rows.push([SIDE_LABEL[r.side] || r.side, r.name, r.phone, r.attend ? 'Có' : 'Không', r.guests, r.note, vnTime(r.created_at), vnTime(r.updated_at)]);
  }
  const csv = '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
  const name = side === 'all' ? 'khach-moi' : 'khach-moi-' + side;
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${name}.csv"`,
    },
  });
}
