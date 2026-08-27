import type { MarketSnapshot } from '../types';

export const LIVE_URL = 'http://201.79.14.31:8080';

export async function fetchLiveSnapshot(): Promise<MarketSnapshot | null> {
  try {
    const res = await fetch(`${LIVE_URL}/snapshot`);
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.trim()) return null;
    const data = JSON.parse(text) as MarketSnapshot;
    if (!data.instruments?.length) return null;
    return data;
  } catch {
    return null;
  }
}
