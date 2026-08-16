import { ALL_CATALOG, CURRENCY_CATALOG, GOLD_CATALOG } from '../data/catalog';
import type { Instrument, MarketSnapshot, Timeframe } from '../types';
import { dateDaysAgo, extractTime, makeSparkline } from '../utils/format';

const TRUNCGIL_URL = 'https://finans.truncgil.com/v4/today.json';
const FRANKFURTER_LATEST = 'https://api.frankfurter.app/latest?from=USD&to=TRY,JPY,EUR,GBP,CHF,AUD,CAD';

type Quote = {
  Buying?: number;
  Selling?: number;
  Change?: number;
  Type?: string;
  Name?: string;
};

type TruncgilPayload = {
  Update_Date?: string;
  [key: string]: Quote | string | undefined;
};

const OUNCE_GRAMS = 31.1034768;

function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value.replace(',', '.'));
  return 0;
}

function quote(payload: TruncgilPayload, key: string): { buy: number; sell: number; change: number } {
  const raw = payload[key];
  if (!raw || typeof raw === 'string') return { buy: 0, sell: 0, change: 0 };
  const buy = num(raw.Buying);
  const sell = num(raw.Selling);
  return {
    buy: buy || sell,
    sell: sell || buy,
    change: num(raw.Change),
  };
}

export async function fetchMarket(): Promise<MarketSnapshot> {
  const [truncgilRes, frankRes] = await Promise.all([
    fetch(TRUNCGIL_URL),
    fetch(FRANKFURTER_LATEST).catch(() => null),
  ]);

  if (!truncgilRes.ok) {
    throw new Error('Kurlar alınamadı');
  }

  const payload = (await truncgilRes.json()) as TruncgilPayload;
  const updatedAt = extractTime(String(payload.Update_Date ?? ''));

  let usdJpy = 0;
  if (frankRes?.ok) {
    const frank = (await frankRes.json()) as { rates?: { JPY?: number } };
    usdJpy = frank.rates?.JPY ?? 0;
  }

  const usd = quote(payload, 'USD');
  const eur = quote(payload, 'EUR');
  const gra = quote(payload, 'GRA');
  const gumus = quote(payload, 'GUMUS');
  const ceyrek = quote(payload, 'CEYREKALTIN');
  const onsApi = quote(payload, 'ONS');

  const ons =
    onsApi.sell > 0
      ? onsApi
      : {
          buy: gra.buy * OUNCE_GRAMS,
          sell: gra.sell * OUNCE_GRAMS,
          change: gra.change,
        };

  const instruments: Instrument[] = [];

  for (const item of CURRENCY_CATALOG) {
    if (item.id === 'EURUSD') {
      const sell = usd.sell ? eur.sell / usd.sell : 0;
      const buy = usd.buy ? eur.buy / usd.buy : sell;
      instruments.push({
        id: item.id,
        code: item.code,
        name: item.name,
        buy,
        sell,
        change: eur.change - usd.change,
        type: item.type,
        updatedAt,
        sparkline: makeSparkline(eur.change - usd.change, item.id),
        decimals: item.decimals,
        converterCode: item.converterCode,
      });
      continue;
    }

    if (item.id === 'JPYTRY') {
      const perYen = usdJpy > 0 && usd.sell > 0 ? usd.sell / usdJpy : quote(payload, 'JPY').sell;
      const perHundred = perYen * 100;
      const change = quote(payload, 'JPY').change || usd.change;
      instruments.push({
        id: item.id,
        code: item.code,
        name: item.name,
        buy: perHundred * 0.997,
        sell: perHundred,
        change,
        type: item.type,
        updatedAt,
        sparkline: makeSparkline(change, item.id),
        decimals: item.decimals,
        converterCode: item.converterCode,
      });
      continue;
    }

    if (!item.apiKey) continue;
    const q = quote(payload, item.apiKey);
    if (!q.sell && !q.buy) continue;
    instruments.push({
      id: item.id,
      code: item.code,
      name: item.name,
      buy: q.buy,
      sell: q.sell,
      change: q.change,
      type: item.type,
      updatedAt,
      sparkline: makeSparkline(q.change, item.id),
      decimals: item.decimals,
      converterCode: item.converterCode,
    });
  }

  for (const item of GOLD_CATALOG) {
    if (item.id === 'ONS') {
      instruments.push({
        id: item.id,
        code: item.code,
        name: item.name,
        buy: ons.buy,
        sell: ons.sell,
        change: ons.change,
        type: item.type,
        updatedAt,
        sparkline: makeSparkline(ons.change, item.id),
        decimals: item.decimals,
        converterCode: item.converterCode,
      });
      continue;
    }

    if (item.id === 'USDKG') {
      const kgTry = gra.sell * 1000;
      const sell = usd.sell ? kgTry / usd.sell : 0;
      instruments.push({
        id: item.id,
        code: item.code,
        name: item.name,
        buy: sell * 0.998,
        sell,
        change: gra.change - usd.change,
        type: item.type,
        updatedAt,
        sparkline: makeSparkline(gra.change, item.id),
        decimals: item.decimals,
      });
      continue;
    }

    if (item.id === 'ALTINGUMUS') {
      const sell = gumus.sell ? gra.sell / gumus.sell : 0;
      instruments.push({
        id: item.id,
        code: item.code,
        name: item.name,
        buy: sell,
        sell,
        change: gra.change - gumus.change,
        type: item.type,
        updatedAt,
        sparkline: makeSparkline(gra.change - gumus.change, item.id),
        decimals: item.decimals,
      });
      continue;
    }

    if (item.id === 'ESKICEYREK') {
      instruments.push({
        id: item.id,
        code: item.code,
        name: item.name,
        buy: ceyrek.buy * 0.97,
        sell: ceyrek.sell * 0.97,
        change: ceyrek.change,
        type: item.type,
        updatedAt,
        sparkline: makeSparkline(ceyrek.change, item.id),
        decimals: item.decimals,
        converterCode: item.converterCode,
      });
      continue;
    }

    if (item.id === 'GUMUSONS') {
      instruments.push({
        id: item.id,
        code: item.code,
        name: item.name,
        buy: gumus.buy * OUNCE_GRAMS,
        sell: gumus.sell * OUNCE_GRAMS,
        change: gumus.change,
        type: item.type,
        updatedAt,
        sparkline: makeSparkline(gumus.change, item.id),
        decimals: item.decimals,
      });
      continue;
    }

    if (!item.apiKey) continue;
    const q = quote(payload, item.apiKey);
    if (!q.sell && !q.buy) continue;
    instruments.push({
      id: item.id,
      code: item.code,
      name: item.name,
      buy: q.buy,
      sell: q.sell,
      change: q.change,
      type: item.type,
      updatedAt,
      sparkline: makeSparkline(q.change, item.id),
      decimals: item.decimals,
      converterCode: item.converterCode,
    });
  }

  return { updatedAt: String(payload.Update_Date ?? updatedAt), instruments };
}

const TIMEFRAME_DAYS: Record<Timeframe, number> = {
  '1d': 1,
  '1w': 7,
  '1m': 30,
  '6m': 182,
  '1y': 365,
  '5y': 1825,
  max: 3650,
};

export async function fetchForexChanges(timeframe: Timeframe): Promise<Record<string, number>> {
  if (timeframe === '1d') return {};

  const date = dateDaysAgo(TIMEFRAME_DAYS[timeframe]);
  const url = `https://api.frankfurter.app/${date}?from=USD&to=TRY,EUR,GBP,CHF,AUD,CAD,JPY,SEK,NOK,DKK,CNY`;
  const [pastRes, latestRes] = await Promise.all([fetch(url), fetch(FRANKFURTER_LATEST)]);
  if (!pastRes.ok || !latestRes.ok) return {};

  const past = (await pastRes.json()) as { rates?: Record<string, number> };
  const latest = (await latestRes.json()) as { rates?: Record<string, number> };
  const pastRates = past.rates ?? {};
  const latestRates = latest.rates ?? {};
  const result: Record<string, number> = {};

  const map: Record<string, string> = {
    USDTRY: 'TRY',
    EURTRY: 'EUR',
    GBPTRY: 'GBP',
    CHFTRY: 'CHF',
    AUDTRY: 'AUD',
    CADTRY: 'CAD',
    JPYTRY: 'JPY',
  };

  const pastTry = pastRates.TRY;
  const latestTry = latestRates.TRY;
  if (pastTry && latestTry) {
    result.USDTRY = ((latestTry - pastTry) / pastTry) * 100;
  }

  for (const [id, key] of Object.entries(map)) {
    if (id === 'USDTRY') continue;
    const pastCross = pastRates[key];
    const latestCross = latestRates[key];
    if (!pastCross || !latestCross || !pastTry || !latestTry) continue;
    const pastPair = pastTry / pastCross;
    const latestPair = latestTry / latestCross;
    result[id] = ((latestPair - pastPair) / pastPair) * 100;
  }

  if (pastRates.EUR && latestRates.EUR) {
    const pastEurUsd = 1 / pastRates.EUR;
    const latestEurUsd = 1 / latestRates.EUR;
    result.EURUSD = ((latestEurUsd - pastEurUsd) / pastEurUsd) * 100;
  }

  return result;
}

export function getInstrumentRateToTry(item: Instrument, amount: number, fromTry: boolean): number {
  if (fromTry) return item.sell ? amount / item.sell : 0;
  return amount * item.sell;
}

export function findInstrument(instruments: Instrument[], id: string): Instrument | undefined {
  return instruments.find((item) => item.id === id);
}

export function convertAmount(
  instruments: Instrument[],
  fromId: string,
  toId: string,
  amount: number,
): number {
  if (fromId === toId) return amount;
  const toTry = (id: string, value: number): number => {
    if (id === 'TRY') return value;
    const inst = findInstrument(instruments, id);
    if (!inst) return 0;
    if (inst.id === 'JPYTRY') return value * (inst.sell / 100);
    if (inst.id === 'EURUSD') {
      const usd = findInstrument(instruments, 'USDTRY');
      return usd ? value * inst.sell * usd.sell : 0;
    }
    return value * inst.sell;
  };

  const fromTry = (id: string, tryAmount: number): number => {
    if (id === 'TRY') return tryAmount;
    const inst = findInstrument(instruments, id);
    if (!inst || !inst.sell) return 0;
    if (inst.id === 'JPYTRY') return tryAmount / (inst.sell / 100);
    if (inst.id === 'EURUSD') {
      const usd = findInstrument(instruments, 'USDTRY');
      return usd ? tryAmount / (inst.sell * usd.sell) : 0;
    }
    return tryAmount / inst.sell;
  };

  return fromTry(toId, toTry(fromId, amount));
}

export { ALL_CATALOG };
