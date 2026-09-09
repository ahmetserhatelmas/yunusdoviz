import http from 'node:http';
import { io as ioClient } from 'socket.io-client';
import { Server } from 'socket.io';

import { getDiscount, setDiscount } from './discount.js';
import { addToken, broadcast, DUYURU_HTML, recordPushAttempt, tokenCount } from './push.js';

const DATSHOP_URL = process.env.DATSHOP_URL || 'https://sse.datshop.com.tr';
const DATSHOP_KEY = process.env.DATSHOP_KEY || '';
const BROADCAST_SECRET = process.env.BROADCAST_SECRET || '';
const PORT = Number(process.env.PORT || 8080);

const RULES = {
  USDTRY: { symbol: 'USDTRY' },
  EURTRY: { symbol: 'EURTRY' },
  EURUSD: { symbol: 'EURUSD', skipDiscount: true },
  GBPTRY: { symbol: 'GBPTRY' },
  CHFTRY: { symbol: 'CHFTRY' },
  AUDTRY: { symbol: 'AUDTRY' },
  CADTRY: { symbol: 'CADTRY' },
  SARTRY: { symbol: 'SARTRY' },
  JPYTRY: { symbol: 'JPYTRY', skipDiscount: true },
  AEDTRY: { symbol: 'AEDTRY' },
  NOKTRY: { symbol: 'NOKTRY' },
  SEKTRY: { symbol: 'SEKTRY' },
  DKKTRY: { symbol: 'DKKTRY' },
  KWDTRY: { symbol: 'KWDTRY' },
  CNYTRY: { symbol: 'CNYTRY' },
  RUBTRY: { symbol: 'RUBTRY' },
  SGDTRY: { symbol: 'SGDTRY' },
  HAS: { symbol: 'ALTIN' },
  GRA: { symbol: 'ALTIN' },
  ONS: { symbol: 'ONS' },
  USDKG: { symbol: 'USDKG', skipDiscount: true },
  YIA: { symbol: 'AYAR22' },
  ALTINGUMUS: { symbol: 'XAUXAG', skipDiscount: true },
  CEYREK: { symbol: 'CEYREK_YENI' },
  ESKICEYREK: { symbol: 'CEYREK_ESKI' },
  YARIM: { symbol: 'YARIM_YENI' },
  TAM: { symbol: 'TEK_YENI' },
  CUMHURIYET: { symbol: 'TEK_YENI' },
  ATA: { symbol: 'ATA_YENI' },
  AYAR14: { symbol: 'AYAR14' },
  AYAR18: { symbol: 'ALTIN', karat: 18 },
  GUMUS: { symbol: 'GUMTRY' },
  GUMUSONS: { symbol: 'XAGUSD', skipDiscount: true },
  GPL: { symbol: 'PLATIN' },
  PAL: { symbol: 'PALADYUM' },
};

const META = {
  USDTRY: { code: 'USDTRY', name: 'Amerikan Doları', type: 'currency', decimals: 3 },
  EURTRY: { code: 'EURTRY', name: 'Euro', type: 'currency', decimals: 3 },
  EURUSD: { code: 'EURUSD', name: 'Euro / Dolar', type: 'cross', decimals: 4 },
  GBPTRY: { code: 'GBPTRY', name: 'İngiliz Sterlini', type: 'currency', decimals: 3 },
  CHFTRY: { code: 'CHFTRY', name: 'İsviçre Frangı', type: 'currency', decimals: 3 },
  AUDTRY: { code: 'AUDTRY', name: 'Avustralya Doları', type: 'currency', decimals: 3 },
  CADTRY: { code: 'CADTRY', name: 'Kanada Doları', type: 'currency', decimals: 3 },
  SARTRY: { code: 'SARTRY', name: 'Suudi Arabistan Riyali', type: 'currency', decimals: 3 },
  JPYTRY: { code: 'JPYTRY', name: 'Japon Yeni', type: 'currency', decimals: 4 },
  AEDTRY: { code: 'AEDTRY', name: 'BAE Dirhemi', type: 'currency', decimals: 3 },
  NOKTRY: { code: 'NOKTRY', name: 'Norveç Kronu', type: 'currency', decimals: 3 },
  SEKTRY: { code: 'SEKTRY', name: 'İsveç Kronu', type: 'currency', decimals: 3 },
  DKKTRY: { code: 'DKKTRY', name: 'Danimarka Kronu', type: 'currency', decimals: 3 },
  KWDTRY: { code: 'KWDTRY', name: 'Kuveyt Dinarı', type: 'currency', decimals: 3 },
  CNYTRY: { code: 'CNYTRY', name: 'Çin Yuanı', type: 'currency', decimals: 3 },
  RUBTRY: { code: 'RUBTRY', name: 'Rus Rublesi', type: 'currency', decimals: 4 },
  SGDTRY: { code: 'SGDTRY', name: 'Singapur Doları', type: 'currency', decimals: 3 },
  HAS: { code: 'HAS ALTIN', name: 'Has Altın', type: 'gold', decimals: 2 },
  GRA: { code: 'GRAM ALTIN', name: 'Gram Altın', type: 'gold', decimals: 2 },
  ONS: { code: 'ONS', name: 'Ons Altın', type: 'gold', decimals: 2 },
  USDKG: { code: 'USD/KG', name: 'Kilogram Altın (USD)', type: 'gold', decimals: 2 },
  YIA: { code: '22 AYAR', name: '22 Ayar Bilezik', type: 'gold', decimals: 2 },
  ALTINGUMUS: { code: 'ALTIN GÜMÜŞ', name: 'Altın / Gümüş Oranı', type: 'gold', decimals: 2 },
  CEYREK: { code: 'YENİ ÇEYREK', name: 'Yeni Çeyrek Altın', type: 'gold', decimals: 2 },
  ESKICEYREK: { code: 'ESKİ ÇEYREK', name: 'Eski Çeyrek Altın', type: 'gold', decimals: 2 },
  YARIM: { code: 'YARIM ALTIN', name: 'Yarım Altın', type: 'gold', decimals: 2 },
  TAM: { code: 'TAM ALTIN', name: 'Tam Altın', type: 'gold', decimals: 2 },
  CUMHURIYET: { code: 'CUMHURİYET', name: 'Cumhuriyet Altını', type: 'gold', decimals: 2 },
  ATA: { code: 'ATA ALTIN', name: 'Ata Altın', type: 'gold', decimals: 2 },
  AYAR14: { code: '14 AYAR', name: '14 Ayar Altın', type: 'gold', decimals: 2 },
  AYAR18: { code: '18 AYAR', name: '18 Ayar Altın', type: 'gold', decimals: 2 },
  GUMUS: { code: 'GÜMÜŞ', name: 'Gram Gümüş', type: 'gold', decimals: 2 },
  GUMUSONS: { code: 'GÜMÜŞ ONS', name: 'Ons Gümüş', type: 'gold', decimals: 2 },
  GPL: { code: 'PLATİN', name: 'Gram Platin', type: 'gold', decimals: 2 },
  PAL: { code: 'PALADYUM', name: 'Gram Paladyum', type: 'gold', decimals: 2 },
};

function num(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const n = Number(value.replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function hhmm(ts) {
  const match = String(ts || '').match(/(\d{2}:\d{2})/);
  if (match) return match[1];
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function mapTicks(raw) {
  const list = Array.isArray(raw) ? raw : [raw];
  const bySymbol = new Map();
  for (const tick of list) {
    if (tick?.symbol) bySymbol.set(tick.symbol, tick);
  }
  const usd = bySymbol.get('USDTRY');
  const usdBid = num(usd?.bid);
  const usdAsk = num(usd?.ask);
  const instruments = [];
  let latest = '';

  for (const [id, rule] of Object.entries(RULES)) {
    const tick = bySymbol.get(rule.symbol);
    if (!tick) continue;
    let buy = num(tick.bid);
    let sell = num(tick.ask);
    let close = num(tick.close);
    if (!buy && !sell) continue;
    if (rule.scale) {
      buy *= rule.scale;
      sell *= rule.scale;
      close *= rule.scale;
    }
    if (rule.toTryViaUsd && usdAsk > 0) {
      buy *= usdBid || usdAsk;
      sell *= usdAsk;
      close *= usdAsk;
    }
    if (rule.karat) {
      buy *= rule.karat / 24;
      sell *= rule.karat / 24;
      close *= rule.karat / 24;
    }
    if (!rule.skipDiscount && META[id]?.type !== 'cross') {
      buy = Math.max(0, buy - getDiscount());
    }
    const updatedAt = hhmm(tick.timestamp);
    if (updatedAt) latest = updatedAt;
    const change = close > 0 && sell > 0 ? ((sell - close) / close) * 100 : 0;
    const meta = META[id];
    instruments.push({
      id,
      code: meta.code,
      name: meta.name,
      buy: buy || sell,
      sell: sell || buy,
      change,
      type: meta.type,
      updatedAt,
      sparkline: [],
      decimals: meta.decimals,
    });
  }

  return {
    updatedAt: latest || hhmm(new Date().toISOString()),
    instruments,
    live: true,
  };
}

let snapshot = { updatedAt: '', instruments: [], live: false };
let datshopOk = false;

function apply(raw) {
  const next = mapTicks(raw);
  if (!next.instruments.length) return;
  snapshot = next;
  io.emit('snapshot', snapshot);
}

function applyDiscountDelta(prev, next) {
  const delta = next - prev;
  if (!delta || !snapshot.instruments.length) return;
  for (const inst of snapshot.instruments) {
    const rule = RULES[inst.id];
    if (!rule || rule.skipDiscount || inst.type === 'cross') continue;
    inst.buy = Math.max(0, inst.buy - delta);
  }
  io.emit('snapshot', snapshot);
}

const upstream = ioClient(DATSHOP_URL, {
  transports: ['polling', 'websocket'],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  auth: { socket_key: DATSHOP_KEY },
  query: { socket_key: DATSHOP_KEY },
});

upstream.on('connect', () => {
  datshopOk = true;
  console.log('datshop connected', upstream.id);
});
upstream.on('price_changed', apply);
upstream.on('price_update', apply);
upstream.on('price', apply);
upstream.on('disconnect', (reason) => {
  datshopOk = false;
  console.log('datshop disconnect', reason);
});
upstream.on('connect_error', (err) => {
  datshopOk = false;
  console.log('datshop error', err.message);
});

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => {
      chunks.push(chunk);
      if (chunks.reduce((n, c) => n + c.length, 0) > 200_000) {
        req.destroy();
        reject(new Error('too large'));
      }
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseFields(req, raw) {
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/json')) {
    try {
      return JSON.parse(raw || '{}');
    } catch {
      return {};
    }
  }
  return Object.fromEntries(new URLSearchParams(raw));
}

const server = http.createServer((req, res) => {
  const path = new URL(req.url || '/', 'http://127.0.0.1').pathname;
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-headers', 'content-type');
  res.setHeader('access-control-allow-methods', 'GET,POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (path === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: true,
        datshop: datshopOk,
        count: snapshot.instruments.length,
        devices: tokenCount(),
        discount: getDiscount(),
      }),
    );
    return;
  }
  if (path === '/snapshot') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(snapshot));
    return;
  }
  if (path === '/push-token' && req.method === 'POST') {
    void readBody(req).then((raw) => {
      const body = parseFields(req, raw);
      recordPushAttempt(body);
      const ok = addToken(body.token);
      res.writeHead(ok ? 200 : 400, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok }));
    });
    return;
  }
  if (path === '/discount' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, discount: getDiscount() }));
    return;
  }
  if (path === '/discount' && req.method === 'POST') {
    void readBody(req).then((raw) => {
      const body = parseFields(req, raw);
      if (!BROADCAST_SECRET || body.secret !== BROADCAST_SECRET) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Şifre yanlış' }));
        return;
      }
      const prev = getDiscount();
      const next = setDiscount(body.discount);
      if (next === null) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: '0 ile 5 arası bir sayı yaz' }));
        return;
      }
      applyDiscountDelta(prev, next);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, discount: next }));
    });
    return;
  }
  if (path === '/duyuru' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(DUYURU_HTML);
    return;
  }
  if (path === '/duyuru' && req.method === 'POST') {
    void readBody(req).then(async (raw) => {
      const body = parseFields(req, raw);
      const type = String(req.headers['content-type'] || '');
      const accept = String(req.headers.accept || '');
      const asJson = type.includes('application/json') || accept.includes('application/json');
      const send = (status, payload) => {
        if (asJson) {
          res.writeHead(status, { 'content-type': 'application/json' });
          res.end(JSON.stringify(payload));
          return;
        }
        if (status === 200) {
          res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
          res.end(
            `<p>Gönderildi: ${payload.sent} cihaz. Expo kabul: ${payload.delivered ?? 0}. Hata: ${payload.failed ?? 0}.</p>${
              payload.errors?.length
                ? `<p>${payload.errors.join(', ')}</p>`
                : ''
            }<p><a href="/duyuru">Yeni duyuru</a></p>`,
          );
          return;
        }
        res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8' });
        res.end(payload.error || 'Hata');
      };
      if (!BROADCAST_SECRET || body.secret !== BROADCAST_SECRET) {
        send(401, { ok: false, error: 'Şifre yanlış' });
        return;
      }
      if (!body.body) {
        send(400, { ok: false, error: 'Metin gerekli' });
        return;
      }
      const result = await broadcast({ title: body.title, body: body.body });
      send(200, {
        ok: true,
        sent: result.sent,
        delivered: result.ok,
        failed: result.failed,
        errors: result.errors,
      });
    });
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

const io = new Server(server, { cors: { origin: '*' } });
io.on('connection', (socket) => {
  if (snapshot.instruments.length) socket.emit('snapshot', snapshot);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`yunus proxy :${PORT}`);
  if (!DATSHOP_KEY) console.log('WARNING: DATSHOP_KEY empty');
});
