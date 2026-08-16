export type InstrumentType = 'currency' | 'gold' | 'cross';

export type Instrument = {
  id: string;
  code: string;
  name: string;
  buy: number;
  sell: number;
  change: number;
  type: InstrumentType;
  updatedAt: string;
  sparkline: number[];
  decimals: number;
  converterCode?: string;
};

export type MarketSnapshot = {
  updatedAt: string;
  instruments: Instrument[];
};

export type PortfolioItem = {
  id: string;
  instrumentId: string;
  amount: number;
  costPrice: number;
  createdAt: string;
};

export type PriceAlarm = {
  id: string;
  instrumentId: string;
  direction: 'above' | 'below';
  price: number;
  enabled: boolean;
  triggered: boolean;
};

export type Timeframe = '1d' | '1w' | '1m' | '6m' | '1y' | '5y' | 'max';
