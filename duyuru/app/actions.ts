'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { cookieOptions, hasSession, sameSecret, SESSION_COOKIE, sessionToken } from './session';

export type FormState = { ok: boolean; message: string } | null;

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<NonNullable<FormState>> {
  const secret = String(formData.get('secret') ?? '');
  const expected = process.env.BROADCAST_SECRET ?? '';
  if (!sameSecret(secret, expected)) {
    return { ok: false, message: 'Şifre yanlış' };
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, sessionToken(expected), cookieOptions());
  redirect('/');
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/');
}

export async function sendDuyuru(
  _prev: FormState,
  formData: FormData,
): Promise<NonNullable<FormState>> {
  if (!(await hasSession())) {
    return { ok: false, message: 'Oturum yok. Tekrar giriş yap.' };
  }

  const title = String(formData.get('title') ?? '').trim().slice(0, 80);
  const body = String(formData.get('body') ?? '').trim().slice(0, 240);
  const secret = process.env.BROADCAST_SECRET ?? '';

  if (!title) {
    return { ok: false, message: 'Başlık zorunlu' };
  }
  if (!body) {
    return { ok: false, message: 'Metin gerekli' };
  }

  const droplet = (process.env.DROPLET_URL ?? '').replace(/\/$/, '');
  if (!droplet || !secret) {
    return { ok: false, message: 'Sunucu adresi eksik' };
  }

  const res = await fetch(`${droplet}/duyuru`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({ secret, title, body }),
  });

  const text = await res.text();
  try {
    const json = JSON.parse(text) as { sent?: number; error?: string };
    if (!res.ok) {
      return { ok: false, message: json.error || 'Gönderilemedi' };
    }
    return { ok: true, message: `Gönderildi: ${Number(json.sent || 0)} cihaz.` };
  } catch {
    if (!res.ok) {
      return { ok: false, message: text || 'Gönderilemedi' };
    }
    const match = text.match(/(\d+)/);
    return { ok: true, message: `Gönderildi: ${match ? match[1] : 0} cihaz.` };
  }
}
