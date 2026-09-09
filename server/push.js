import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TOKEN_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'push-tokens.json');
const LAST_PUSH_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'last-push.json');
const EXPO_PUSH = 'https://exp.host/--/api/v2/push/send';

function loadTokens() {
  try {
    const raw = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
    return Array.isArray(raw) ? raw.filter((t) => typeof t === 'string') : [];
  } catch {
    return [];
  }
}

function saveTokens(tokens) {
  fs.writeFileSync(TOKEN_FILE, JSON.stringify([...new Set(tokens)], null, 2));
}

export function recordPushAttempt(body) {
  try {
    fs.writeFileSync(
      LAST_PUSH_FILE,
      JSON.stringify({ at: new Date().toISOString(), body }, null, 2),
    );
  } catch {
    // ignore
  }
}

export function addToken(token) {
  if (!token || typeof token !== 'string' || !token.startsWith('ExponentPushToken[')) {
    return false;
  }
  const tokens = loadTokens();
  if (!tokens.includes(token)) {
    tokens.push(token);
  }
  saveTokens(tokens);
  return true;
}

export function tokenCount() {
  return loadTokens().length;
}

function ticketItems(json) {
  const data = json?.data;
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') return [data];
  return [];
}

export async function broadcast({ title, body }) {
  const tokens = loadTokens();
  if (!tokens.length) return { sent: 0, ok: 0, failed: 0, errors: [] };
  const messages = tokens.map((to) => ({
    to,
    title: String(title || 'Yunus Döviz').slice(0, 80),
    body: String(body || '').slice(0, 240),
    sound: 'default',
    priority: 'high',
  }));
  const errors = [];
  let ok = 0;
  const stale = new Set();
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100);
    const res = await fetch(EXPO_PUSH, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(chunk),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok && json?.errors) {
      for (const err of json.errors) {
        errors.push(err.message || 'Expo hatası');
      }
    }
    ticketItems(json).forEach((ticket, index) => {
      if (ticket.status === 'ok') {
        ok += 1;
        return;
      }
      const code = ticket.details?.error || ticket.message || 'error';
      errors.push(code);
      if (code === 'DeviceNotRegistered') {
        stale.add(chunk[index]?.to);
      }
    });
  }
  if (stale.size) {
    saveTokens(tokens.filter((token) => !stale.has(token)));
  }
  return {
    sent: tokens.length,
    ok,
    failed: tokens.length - ok,
    errors: [...new Set(errors)],
  };
}

export const DUYURU_HTML = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Yunus Döviz Duyuru</title>
  <style>
    body { font-family: -apple-system, system-ui, sans-serif; max-width: 420px; margin: 40px auto; padding: 0 16px; }
    input, textarea { width: 100%; padding: 10px; margin: 6px 0 14px; box-sizing: border-box; }
    button { width: 100%; padding: 12px; background: #111; color: #ffde00; border: 0; font-weight: 800; }
  </style>
</head>
<body>
  <h1>Bildirim gönder</h1>
  <p>Uygulamayı açıp izin veren kullanıcılara gider.</p>
  <form method="POST" action="/duyuru">
    <label>Şifre</label>
    <input name="secret" type="password" required />
    <label>Başlık</label>
    <input name="title" maxlength="80" required placeholder="Yunus Döviz" />
    <label>Metin</label>
    <textarea name="body" rows="4" maxlength="240" required></textarea>
    <button type="submit">Gönder</button>
  </form>
</body>
</html>`;
