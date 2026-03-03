import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json();
  const { note, groupId } = body;
  const updates: string[] = [];
  const values: unknown[] = [];
  if (typeof note !== 'undefined') {
    updates.push('note = ?');
    values.push(note || null);
  }
  if (typeof groupId !== 'undefined') {
    updates.push('group_id = ?');
    values.push(groupId ? Number(groupId) : null);
  }
  if (updates.length === 0) return NextResponse.json({ ok: true });
  values.push(id, user.id);
  await query(
    'UPDATE packages SET ' + updates.join(', ') + ' WHERE id = ? AND user_id = ?',
    values
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await context.params;
  await query('DELETE FROM packages WHERE id = ? AND user_id = ?', [id, user.id]);
  return NextResponse.json({ ok: true });
}
