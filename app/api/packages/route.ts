import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

function rowToPackage(row: Record<string, unknown>) {
  const data = row.raw_json ? (typeof row.raw_json === 'string' ? JSON.parse(row.raw_json as string) : row.raw_json) : null;
  return {
    id: String(row.id),
    trackingNumber: row.tracking_number,
    type: row.type || 'air',
    groupId: row.group_id ? String(row.group_id) : undefined,
    note: row.note || undefined,
    data: data ? {
      RefNumber: data.RefNumber ?? row.ref_number,
      RecipientName: data.RecipientName ?? row.recipient_name,
      Comment: data.Comment ?? row.comment,
      weight: Number(data.weight ?? row.weight ?? 0),
      Status: data.Status ?? row.status,
      ReceivedDate: data.ReceivedDate ?? row.received_date,
      FlightNumber: data.FlightNumber ?? row.flight_number,
      qty: Number(data.qty ?? row.qty ?? 0),
      EAT: data.EAT ?? row.eat,
      SentFrom: data.SentFrom ?? row.sent_from,
    } : undefined,
    loading: false,
    error: undefined,
  };
}

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const rows = await query<Record<string, unknown>[]>(
    'SELECT * FROM packages WHERE user_id = ? ORDER BY updated_at DESC',
    [user.id]
  );
  const list = Array.isArray(rows) ? rows : [];
  return NextResponse.json({ packages: list.map(rowToPackage) });
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const { trackingNumber, type, groupId, note, data } = body;
  if (!trackingNumber) return NextResponse.json({ error: 'trackingNumber required' }, { status: 400 });
  const raw = data ? JSON.stringify(data) : null;
  const d = data || {};
  const tracking = String(trackingNumber).trim();

  const existing = await query<Record<string, unknown>[]>(
    'SELECT id FROM packages WHERE user_id = ? AND tracking_number = ?',
    [user.id, tracking]
  );
  const existingRow = Array.isArray(existing) ? existing[0] : null;

  if (existingRow && existingRow.id != null) {
    await query(
      `UPDATE packages SET group_id=?, type=?, note=?, recipient_name=?, status=?, weight=?, received_date=?, flight_number=?, sent_from=?, eat=?, qty=?, comment=?, ref_number=?, raw_json=?, updated_at=NOW()
       WHERE id = ? AND user_id = ?`,
      [
        groupId ? Number(groupId) : null,
        type || 'air',
        note ?? null,
        d.RecipientName || null,
        d.Status || null,
        d.weight ?? null,
        d.ReceivedDate || null,
        d.FlightNumber || null,
        d.SentFrom || null,
        d.EAT || null,
        d.qty ?? null,
        d.Comment || null,
        d.RefNumber || null,
        raw,
        existingRow.id,
        user.id,
      ]
    );
    const rows = await query<Record<string, unknown>[]>(
      'SELECT * FROM packages WHERE id = ? AND user_id = ?',
      [existingRow.id, user.id]
    );
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    return NextResponse.json({ package: rowToPackage(row) });
  }

  await query(
    `INSERT INTO packages (user_id, group_id, tracking_number, type, note, recipient_name, status, weight, received_date, flight_number, sent_from, eat, qty, comment, ref_number, raw_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      groupId ? Number(groupId) : null,
      tracking,
      type || 'air',
      note || null,
      d.RecipientName || null,
      d.Status || null,
      d.weight ?? null,
      d.ReceivedDate || null,
      d.FlightNumber || null,
      d.SentFrom || null,
      d.EAT || null,
      d.qty ?? null,
      d.Comment || null,
      d.RefNumber || null,
      raw,
    ]
  );
  const rows = await query<Record<string, unknown>[]>('SELECT * FROM packages WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.id]);
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return NextResponse.json({ error: 'Insert failed' }, { status: 500 });
  return NextResponse.json({ package: rowToPackage(row) });
}
