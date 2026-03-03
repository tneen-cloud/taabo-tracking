import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { createSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }
    const rows = await query<{ id: number; email: string; name: string | null; password_hash: string }[]>(
      'SELECT id, email, name, password_hash FROM users WHERE email = ?',
      [email.trim().toLowerCase()]
    );
    const user = Array.isArray(rows) ? rows[0] : null;
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    const token = await createSession(user.id);
    const expires = new Date();
    expires.setDate(expires.getDate() + 3650); /* 10 years - stay logged in until logout */
    const res = NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
    res.cookies.set('taabo_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 3650 * 24 * 60 * 60,
      expires,
    });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
