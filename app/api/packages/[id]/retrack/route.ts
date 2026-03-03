import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await context.params;

  const rows = await query<{ tracking_number: string; type: string }[]>(
    'SELECT tracking_number, type FROM packages WHERE id = ? AND user_id = ?',
    [id, user.id]
  );
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return NextResponse.json({ error: 'Package not found' }, { status: 404 });

  const trackRes = await fetch('https://api.tajmex.com/all/parcels/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tracking: row.tracking_number, type: row.type || 'air' }),
  });
  if (!trackRes.ok) return NextResponse.json({ error: 'Tracking API failed' }, { status: 502 });
  const result = await trackRes.json();
  const detail = result.status === 'success' && result.data?.details?.length ? result.data.details[0] : null;

  if (detail) {
    await query(
      `UPDATE packages SET recipient_name=?, status=?, weight=?, received_date=?, flight_number=?, sent_from=?, eat=?, qty=?, comment=?, ref_number=?, raw_json=? WHERE id=? AND user_id=?`,
      [
        detail.RecipientName || null,
        detail.Status || null,
        detail.weight ?? null,
        detail.ReceivedDate || null,
        detail.FlightNumber || null,
        detail.SentFrom || null,
        detail.EAT || null,
        detail.qty ?? null,
        detail.Comment || null,
        detail.RefNumber || null,
        JSON.stringify(detail),
        id,
        user.id,
      ]
    );
  }

  const updated = await query<Record<string, unknown>[]>('SELECT * FROM packages WHERE id = ? AND user_id = ?', [id, user.id]);
  const pkg = Array.isArray(updated) ? updated[0] : null;
  if (!pkg) return NextResponse.json({ error: 'Update failed' }, { status: 500 });

  const data = pkg.raw_json ? (typeof pkg.raw_json === 'string' ? JSON.parse(pkg.raw_json) : pkg.raw_json) : null;
  return NextResponse.json({
    package: {
      id: String(pkg.id),
      trackingNumber: pkg.tracking_number,
      type: pkg.type || 'air',
      groupId: pkg.group_id ? String(pkg.group_id) : undefined,
      note: pkg.note || undefined,
      loading: false,
      data: data || undefined,
    },
  });
}
