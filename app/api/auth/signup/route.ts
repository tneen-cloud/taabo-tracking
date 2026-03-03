import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { createSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name } = body;
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }
    const hash = await bcrypt.hash(password, 10);
    await query(
      'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
      [email.trim().toLowerCase(), hash, name?.trim() || null]
    );
    const rows = await query<{ id: number }[]>('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    const userId = (Array.isArray(rows) ? rows[0] : rows)?.id;
    if (!userId) return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    const token = await createSession(userId);
    const expires = new Date();
    expires.setDate(expires.getDate() + 3650); /* 10 years - stay logged in until logout */
    const res = NextResponse.json({ user: { id: userId, email: email.trim().toLowerCase(), name: name?.trim() || null } });
    res.cookies.set('taabo_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 3650 * 24 * 60 * 60,
      expires,
    });
    return res;
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Signup failed' }, { status: 500 });
  }
}
