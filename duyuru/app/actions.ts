'use server';

export type SendState = { ok: boolean; message: string } | null;

export async function sendDuyuru(
  _prev: SendState,
  formData: FormData,
): Promise<NonNullable<SendState>> {
  const secret = String(formData.get('secret') ?? '');
  const title = String(formData.get('title') ?? '').slice(0, 80);
  const body = String(formData.get('body') ?? '').slice(0, 240);

  const expected = process.env.BROADCAST_SECRET ?? '';
  if (!expected || secret !== expected) {
    return { ok: false, message: 'Şifre yanlış' };
  }
  if (!body.trim()) {
    return { ok: false, message: 'Metin gerekli' };
  }

  const droplet = (process.env.DROPLET_URL ?? '').replace(/\/$/, '');
  if (!droplet) {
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
