import { CURRENCY_CATALOG, GOLD_CATALOG } from '../data/catalog';
import type { Instrument } from '../types';
import { toIsoDate } from '../utils/format';

const OUNCE_GRAMS = 31.1034768;
const SPREAD = 0.004;

type UsdPayload = {
  date?: string;
  usd?: Record<string, number>;
};

export type HistoryQuote = Pick<Instrument, 'id' | 'code' | 'name' | 'buy' | 'sell' | 'type' | 'decimals'>;

function shiftIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, (m ?? 1) - 1, (d ?? 1) + days);
  return toIsoDate(date);
}

function pair(sell: number): { buy: number; sell: number } {
  if (!Number.isFinite(sell) || sell <= 0) return { buy: 0, sell: 0 };
  return { buy: sell * (1 - SPREAD), sell };
}

async function fetchUsdTable(iso: string): Promise<{ usedDate: string; usd: Record<string, number> }> {
  for (let i = 0; i < 6; i++) {
    const day = shiftIso(iso, -i);
    const urls = [
      `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${day}/v1/currencies/usd.min.json`,
      `https://${day}.currency-api.pages.dev/v1/currencies/usd.min.json`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const json = (await res.json()) as UsdPayload;
        if (json.usd?.try) return { usedDate: json.date ?? day, usd: json.usd };
      } catch {
        // try next source
      }
    }
  }
  throw new Error('Bu tarih için kur bulunamadı');
}

function tryPer(usd: Record<string, number>, code: string): number {
  const tryRate = usd.try;
  const other = usd[code];
  if (!tryRate || !other) return 0;
  return tryRate / other;
}

export async function fetchHistoricalMarket(iso: string): Promise<{ usedDate: string; quotes: HistoryQuote[] }> {
  const { usedDate, usd } = await fetchUsdTable(iso);
  const quotes: HistoryQuote[] = [];

  for (const item of CURRENCY_CATALOG) {
    let sell = 0;
    if (item.id === 'USDTRY') sell = usd.try ?? 0;
    else if (item.id === 'EURUSD') sell = usd.eur ? 1 / usd.eur : 0;
    else if (item.id === 'JPYTRY') sell = tryPer(usd, 'jpy') * 100;
    else if (item.apiKey) sell = tryPer(usd, item.apiKey.toLowerCase());
    const { buy } = pair(sell);
    if (!sell) continue;
    quotes.push({
      id: item.id,
      code: item.code,
      name: item.name,
      buy,
      sell,
      type: item.type,
      decimals: item.decimals,
    });
  }

  const ounceUsd = usd.xau ? 1 / usd.xau : 0;
  const ounceTry = ounceUsd * (usd.try ?? 0);
  const gramTry = ounceTry / OUNCE_GRAMS;
  const silverOzUsd = usd.xag ? 1 / usd.xag : 0;
  const silverOzTry = silverOzUsd * (usd.try ?? 0);
  const silverGram = silverOzTry / OUNCE_GRAMS;
  const platGram = usd.xpt ? (1 / usd.xpt) * (usd.try ?? 0) / OUNCE_GRAMS : 0;
  const palGram = usd.xpd ? (1 / usd.xpd) * (usd.try ?? 0) / OUNCE_GRAMS : 0;
  const eurTry = tryPer(usd, 'eur');

  const goldSells: Record<string, number> = {
    HAS: gramTry * 0.995,
    ONS: ounceTry,
    USDKG: usd.try ? (gramTry * 1000) / usd.try : 0,
    EURKG: eurTry ? (gramTry * 1000) / eurTry : 0,
    YIA: gramTry * (22 / 24),
    GRA: gramTry,
    ALTINGUMUS: silverGram ? gramTry / silverGram : 0,
    CEYREK: gramTry * 1.754,
    ESKICEYREK: gramTry * 1.754 * 0.97,
    YARIM: gramTry * 3.5,
    TAM: gramTry * 7.015,
    CUMHURIYET: gramTry * 7.216,
    ATA: gramTry * 7.216,
    AYAR14: gramTry * (14 / 24),
    AYAR18: gramTry * (18 / 24),
    GUMUS: silverGram,
    GUMUSONS: silverOzTry,
    GPL: platGram,
    PAL: palGram,
  };

  const goldExtra = [
    { id: 'EURKG', code: 'EUR/KG', name: 'Kilogram Altın (EUR)', type: 'gold' as const, decimals: 2 },
  ];

  for (const item of [...GOLD_CATALOG.slice(0, 3), ...goldExtra, ...GOLD_CATALOG.slice(3)]) {
    const sell = goldSells[item.id] ?? 0;
    if (!sell) continue;
    const { buy } = pair(sell);
    quotes.push({
      id: item.id,
      code: item.code,
      name: item.name,
      buy,
      sell,
      type: item.type,
      decimals: item.decimals,
    });
  }

  return { usedDate, quotes };
}
