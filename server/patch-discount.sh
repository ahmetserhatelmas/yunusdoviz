#!/bin/bash
set -euo pipefail
cd /opt/yunus
cat > discount.js << 'EOF'
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'discount.json');

function readSaved() {
  try {
    const n = Number(JSON.parse(fs.readFileSync(FILE, 'utf8')).discount);
    if (Number.isFinite(n) && n >= 0 && n <= 5) return Math.round(n * 100) / 100;
  } catch {
    // yok
  }
  const env = Number(process.env.BUY_DISCOUNT || 0.15);
  return Number.isFinite(env) ? Math.round(env * 100) / 100 : 0.15;
}

let value = readSaved();

export function getDiscount() {
  return value;
}

export function setDiscount(next) {
  const n = Number(String(next).replace(',', '.'));
  if (!Number.isFinite(n) || n < 0 || n > 5) return null;
  value = Math.round(n * 100) / 100;
  fs.writeFileSync(FILE, JSON.stringify({ discount: value }, null, 2));
  return value;
}
EOF

python3 - << 'PY'
from pathlib import Path
p = Path('/opt/yunus/index.js')
t = p.read_text()
if "from './discount.js'" not in t:
    t = t.replace(
        "import { addToken, broadcast, DUYURU_HTML, tokenCount } from './push.js';",
        "import { getDiscount, setDiscount } from './discount.js';\nimport { addToken, broadcast, DUYURU_HTML, tokenCount } from './push.js';",
    )
    t = t.replace(
        "import { addToken, broadcast, DUYURU_HTML, recordPushAttempt, tokenCount } from './push.js';",
        "import { getDiscount, setDiscount } from './discount.js';\nimport { addToken, broadcast, DUYURU_HTML, recordPushAttempt, tokenCount } from './push.js';",
    )
if 'const BUY_DISCOUNT =' in t:
    t = t.replace("const BUY_DISCOUNT = Number(process.env.BUY_DISCOUNT || 0.15);\n", "")
t = t.replace('buy - BUY_DISCOUNT', 'buy - getDiscount()')
old_health = 'JSON.stringify({ ok: true, datshop: datshopOk, count: snapshot.instruments.length, devices: tokenCount() })'
new_health = 'JSON.stringify({ ok: true, datshop: datshopOk, count: snapshot.instruments.length, devices: tokenCount(), discount: getDiscount() })'
t = t.replace(old_health, new_health)
if 'function applyDiscountDelta' not in t:
    t = t.replace(
        """function apply(raw) {
  const next = mapTicks(raw);
  if (!next.instruments.length) return;
  snapshot = next;
  io.emit('snapshot', snapshot);
}""",
        """function apply(raw) {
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
}""",
    )
if "path === '/discount'" not in t:
    insert = """  if (path === '/discount' && req.method === 'GET') {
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
"""
    needle = "  if (path === '/duyuru' && req.method === 'GET') {"
    if needle not in t:
        raise SystemExit('duyuru GET not found')
    t = t.replace(needle, insert + needle, 1)
p.write_text(t)
print('index patched')
PY
systemctl restart yunus-rates
sleep 2
curl -sS http://127.0.0.1:8080/health; echo
curl -sS http://127.0.0.1:8080/discount; echo
