import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'duyuru_session';

export function sessionToken(secret: string) {
  return createHmac('sha256', secret).update('yunus-duyuru').digest('hex');
}

export function sameSecret(given: string, expected: string) {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (!expected || a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function hasSession() {
  const expected = process.env.BROADCAST_SECRET ?? '';
  if (!expected) return false;
  const value = (await cookies()).get(SESSION_COOKIE)?.value ?? '';
  const token = sessionToken(expected);
  return sameSecret(value, token);
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };
}
