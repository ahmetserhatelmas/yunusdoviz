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
