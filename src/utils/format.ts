export function formatNumber(value: number, decimals = 3): string {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  const digits = abs >= 1000 ? Math.min(decimals, 2) : abs >= 10 ? decimals : Math.max(decimals, 4);
  return value.toLocaleString('tr-TR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '%0,00';
  const sign = value < 0 ? '-' : '';
  return `%${sign}${Math.abs(value).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function parseLocaleNumber(text: string): number {
  const normalized = text.replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
}

export function extractTime(isoOrDate: string): string {
  const match = isoOrDate.match(/(\d{2}:\d{2})/);
  if (match) return match[1];
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function makeSparkline(change: number, seed: string): number[] {
  const points = 14;
  const values: number[] = [];
  let v = 50;
  let hash = 0;
  for (const c of seed) hash = (hash * 31 + c.charCodeAt(0)) | 0;
  for (let i = 0; i < points; i++) {
    hash = (Math.imul(hash, 1664525) + 1013904223) | 0;
    const noise = ((hash % 100) / 100 - 0.5) * 7;
    v += (change / points) * 8 + noise;
    values.push(v);
  }
  return values;
}

export function dateDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTR(date: Date): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}.${m}.${date.getFullYear()}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}
