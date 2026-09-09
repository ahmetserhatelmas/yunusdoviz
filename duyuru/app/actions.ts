'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { cookieOptions, hasSession, sameSecret, SESSION_COOKIE, sessionToken } from './session';

export type FormState = { ok: boolean; message: string; discount?: number } | null;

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

export async function fetchDiscount(): Promise<number | null> {
  const droplet = (process.env.DROPLET_URL ?? '').replace(/\/$/, '');
  if (!droplet) return null;
  try {
    const res = await fetch(`${droplet}/discount`, { cache: 'no-store' });
    const json = (await res.json()) as { discount?: number };
    return typeof json.discount === 'number' ? json.discount : null;
  } catch {
    return null;
  }
}

export async function saveDiscount(
  _prev: FormState,
  formData: FormData,
): Promise<NonNullable<FormState>> {
  if (!(await hasSession())) {
    return { ok: false, message: 'Oturum yok. Tekrar giriş yap.' };
  }

  const secret = process.env.BROADCAST_SECRET ?? '';
  const droplet = (process.env.DROPLET_URL ?? '').replace(/\/$/, '');
  if (!droplet || !secret) {
    return { ok: false, message: 'Sunucu adresi eksik' };
  }

  const discount = String(formData.get('discount') ?? '').replace(',', '.').trim();
  const res = await fetch(`${droplet}/discount`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({ secret, discount }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    discount?: number;
    error?: string;
  };
  if (!res.ok) {
    return { ok: false, message: json.error || 'Kaydedilemedi' };
  }
  const saved = typeof json.discount === 'number' ? json.discount : Number(discount);
  return {
    ok: true,
    discount: saved,
    message: `Alış iskontosu −${saved.toFixed(2)} TL. Telefonda anında görünür.`,
  };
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
    const json = JSON.parse(text) as {
      sent?: number;
      delivered?: number;
      failed?: number;
      errors?: string[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, message: json.error || 'Gönderilemedi' };
    }
    const extra =
      json.errors?.length ? ` Expo: ${json.errors.join(', ')}` : '';
    const delivered =
      typeof json.delivered === 'number' ? ` Kabul: ${json.delivered}.` : '';
    const failed = json.failed ? ` Hata: ${json.failed}.` : '';
    return {
      ok: !json.failed,
      message: `Gönderildi: ${Number(json.sent || 0)} cihaz.${delivered}${failed}${extra}`,
    };
  } catch {
    if (!res.ok) {
      return { ok: false, message: text || 'Gönderilemedi' };
    }
    const match = text.match(/(\d+)/);
    return { ok: true, message: `Gönderildi: ${match ? match[1] : 0} cihaz.` };
  }
}
