import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const rows = await query<{ id: number; name: string }[]>('SELECT id, name FROM user_groups WHERE user_id = ? ORDER BY name', [user.id]);
  const list = Array.isArray(rows) ? rows : [];
  return NextResponse.json({ groups: list.map((g) => ({ id: String(g.id), name: g.name })) });
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const { name } = body;
  if (!name || !String(name).trim()) return NextResponse.json({ error: 'name required' }, { status: 400 });
  await query('INSERT INTO user_groups (user_id, name) VALUES (?, ?)', [user.id, String(name).trim()]);
  const rows = await query<{ id: number }[]>('SELECT id FROM user_groups WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.id]);
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return NextResponse.json({ error: 'Insert failed' }, { status: 500 });
  return NextResponse.json({ group: { id: String(row.id), name: String(name).trim() } });
}
