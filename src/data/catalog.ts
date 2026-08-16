import type { InstrumentType } from '../types';

export type CatalogItem = {
  id: string;
  apiKey?: string;
  code: string;
  name: string;
  type: InstrumentType;
  decimals: number;
  converterCode?: string;
  ticker?: boolean;
};

export const CURRENCY_CATALOG: CatalogItem[] = [
  { id: 'USDTRY', apiKey: 'USD', code: 'USDTRY', name: 'Amerikan Doları', type: 'currency', decimals: 3, converterCode: 'USD', ticker: true },
  { id: 'EURTRY', apiKey: 'EUR', code: 'EURTRY', name: 'Euro', type: 'currency', decimals: 3, converterCode: 'EUR', ticker: true },
  { id: 'EURUSD', code: 'EURUSD', name: 'Euro / Dolar', type: 'cross', decimals: 4, converterCode: 'EURUSD' },
  { id: 'GBPTRY', apiKey: 'GBP', code: 'GBPTRY', name: 'İngiliz Sterlini', type: 'currency', decimals: 3, converterCode: 'GBP', ticker: true },
  { id: 'CHFTRY', apiKey: 'CHF', code: 'CHFTRY', name: 'İsviçre Frangı', type: 'currency', decimals: 3, converterCode: 'CHF' },
  { id: 'AUDTRY', apiKey: 'AUD', code: 'AUDTRY', name: 'Avustralya Doları', type: 'currency', decimals: 3, converterCode: 'AUD' },
  { id: 'CADTRY', apiKey: 'CAD', code: 'CADTRY', name: 'Kanada Doları', type: 'currency', decimals: 3, converterCode: 'CAD' },
  { id: 'SARTRY', apiKey: 'SAR', code: 'SARTRY', name: 'Suudi Arabistan Riyali', type: 'currency', decimals: 3, converterCode: 'SAR' },
  { id: 'JPYTRY', apiKey: 'JPY', code: 'JPYTRY', name: 'Japon Yeni (100)', type: 'currency', decimals: 3, converterCode: 'JPY', ticker: true },
  { id: 'AEDTRY', apiKey: 'AED', code: 'AEDTRY', name: 'BAE Dirhemi', type: 'currency', decimals: 3, converterCode: 'AED' },
  { id: 'NOKTRY', apiKey: 'NOK', code: 'NOKTRY', name: 'Norveç Kronu', type: 'currency', decimals: 3, converterCode: 'NOK' },
  { id: 'SEKTRY', apiKey: 'SEK', code: 'SEKTRY', name: 'İsveç Kronu', type: 'currency', decimals: 3, converterCode: 'SEK' },
  { id: 'DKKTRY', apiKey: 'DKK', code: 'DKKTRY', name: 'Danimarka Kronu', type: 'currency', decimals: 3, converterCode: 'DKK' },
  { id: 'KWDTRY', apiKey: 'KWD', code: 'KWDTRY', name: 'Kuveyt Dinarı', type: 'currency', decimals: 3, converterCode: 'KWD' },
  { id: 'CNYTRY', apiKey: 'CNY', code: 'CNYTRY', name: 'Çin Yuanı', type: 'currency', decimals: 3, converterCode: 'CNY' },
  { id: 'RUBTRY', apiKey: 'RUB', code: 'RUBTRY', name: 'Rus Rublesi', type: 'currency', decimals: 4, converterCode: 'RUB' },
  { id: 'SGDTRY', apiKey: 'SGD', code: 'SGDTRY', name: 'Singapur Doları', type: 'currency', decimals: 3, converterCode: 'SGD' },
];

export const GOLD_CATALOG: CatalogItem[] = [
  { id: 'HAS', apiKey: 'HAS', code: 'HAS ALTIN', name: 'Has Altın', type: 'gold', decimals: 2, converterCode: 'HAS', ticker: true },
  { id: 'ONS', apiKey: 'ONS', code: 'ONS', name: 'Ons Altın', type: 'gold', decimals: 2, converterCode: 'ONS', ticker: true },
  { id: 'USDKG', code: 'USD/KG', name: 'Kilogram Altın (USD)', type: 'gold', decimals: 2 },
  { id: 'YIA', apiKey: 'YIA', code: '22 AYAR', name: '22 Ayar Bilezik', type: 'gold', decimals: 2, converterCode: 'YIA' },
  { id: 'GRA', apiKey: 'GRA', code: 'GRAM ALTIN', name: 'Gram Altın', type: 'gold', decimals: 2, converterCode: 'GRA', ticker: true },
  { id: 'ALTINGUMUS', code: 'ALTIN GÜMÜŞ', name: 'Altın / Gümüş Oranı', type: 'gold', decimals: 2 },
  { id: 'CEYREK', apiKey: 'CEYREKALTIN', code: 'YENİ ÇEYREK', name: 'Yeni Çeyrek Altın', type: 'gold', decimals: 2, converterCode: 'CEYREK' },
  { id: 'ESKICEYREK', code: 'ESKİ ÇEYREK', name: 'Eski Çeyrek Altın', type: 'gold', decimals: 2, converterCode: 'ESKICEYREK' },
  { id: 'YARIM', apiKey: 'YARIMALTIN', code: 'YARIM ALTIN', name: 'Yarım Altın', type: 'gold', decimals: 2, converterCode: 'YARIM' },
  { id: 'TAM', apiKey: 'TAMALTIN', code: 'TAM ALTIN', name: 'Tam Altın', type: 'gold', decimals: 2, converterCode: 'TAM' },
  { id: 'CUMHURIYET', apiKey: 'CUMHURIYETALTINI', code: 'CUMHURİYET', name: 'Cumhuriyet Altını', type: 'gold', decimals: 2, converterCode: 'CUMHURIYET' },
  { id: 'ATA', apiKey: 'ATAALTIN', code: 'ATA ALTIN', name: 'Ata Altın', type: 'gold', decimals: 2, converterCode: 'ATA' },
  { id: 'AYAR14', apiKey: '14AYARALTIN', code: '14 AYAR', name: '14 Ayar Altın', type: 'gold', decimals: 2, converterCode: 'AYAR14' },
  { id: 'AYAR18', apiKey: '18AYARALTIN', code: '18 AYAR', name: '18 Ayar Altın', type: 'gold', decimals: 2, converterCode: 'AYAR18' },
  { id: 'GUMUS', apiKey: 'GUMUS', code: 'GÜMÜŞ', name: 'Gram Gümüş', type: 'gold', decimals: 2, converterCode: 'GUMUS', ticker: true },
  { id: 'GUMUSONS', code: 'GÜMÜŞ ONS', name: 'Ons Gümüş', type: 'gold', decimals: 2 },
  { id: 'GPL', apiKey: 'GPL', code: 'PLATİN', name: 'Gram Platin', type: 'gold', decimals: 2, converterCode: 'GPL' },
  { id: 'PAL', apiKey: 'PAL', code: 'PALADYUM', name: 'Gram Paladyum', type: 'gold', decimals: 2, converterCode: 'PAL' },
];

export const ALL_CATALOG = [...CURRENCY_CATALOG, ...GOLD_CATALOG];

export const TRY_UNIT = {
  id: 'TRY',
  code: 'TRY',
  name: 'Türk Lirası',
  converterCode: 'TRY',
};

export function catalogById(id: string): CatalogItem | undefined {
  return ALL_CATALOG.find((item) => item.id === id);
}
