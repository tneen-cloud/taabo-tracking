import { cookies } from 'next/headers';
import { query } from './db';

const SESSION_COOKIE = 'taabo_session';
/** Session lasts 10 years so user stays logged in until they explicitly logout. */
const SESSION_DAYS = 3650;

export interface User {
  id: number;
  email: string;
  name: string | null;
}

function generateToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let t = '';
  for (let i = 0; i < 48; i++) t += chars.charAt(Math.floor(Math.random() * chars.length));
  return t;
}

export async function getSession(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await query<{ user_id: number; email: string; name: string | null }[]>(
    `SELECT s.user_id, u.email, u.name FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = ? AND s.expires_at > NOW()`,
    [token]
  );
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return null;
  return { id: row.user_id, email: row.email, name: row.name };
}

export async function createSession(userId: number): Promise<string> {
  const token = generateToken();
  const expires = new Date();
  expires.setDate(expires.getDate() + SESSION_DAYS);
  await query(
    'INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)',
    [userId, token, expires]
  );
  return token;
}

export async function destroySession(token: string): Promise<void> {
  await query('DELETE FROM sessions WHERE token = ?', [token]);
}

export function sessionCookieOptions(expires: Date) {
  return {
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    expires,
  };
}
