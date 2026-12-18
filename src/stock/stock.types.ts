export const RANGES = ['5d', '1mo', '3mo', '6mo', '1y', '5y'] as const;
export type Range = (typeof RANGES)[number];

export interface Quote {
  symbol: string;
  name: string | null;
  currency: string;
  exchange: string;
  price: number;
  previousClose: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  time: string;
  source: 'Yahoo Finance';
}

export interface PricePoint {
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  volume: number | null;
}

export interface History {
  symbol: string;
  currency: string;
  range: Range;
  prices: PricePoint[];
  source: 'Yahoo Finance';
}

export interface SearchItem {
  symbol: string;
  name: string | null;
  exchange: string | null;
  type: string | null;
}

export interface SearchResult {
  query: string;
  results: SearchItem[];
  source: 'Yahoo Finance';
}

// --- รูปแบบข้อมูลที่ Yahoo Finance ส่งกลับมา (เฉพาะส่วนที่ใช้) ---
export interface YahooChartResult {
  meta: {
    symbol: string;
    currency: string;
    exchangeName: string;
    regularMarketPrice: number;
    regularMarketTime: number;
    chartPreviousClose?: number;
    previousClose?: number;
    regularMarketDayHigh?: number;
    regularMarketDayLow?: number;
    shortName?: string;
    longName?: string;
  };
  timestamp?: number[];
  indicators: {
    quote: Array<{
      open: (number | null)[];
      high: (number | null)[];
      low: (number | null)[];
      close: (number | null)[];
      volume: (number | null)[];
    }>;
  };
}

export interface YahooChartResponse {
  chart: { result: YahooChartResult[] | null; error: unknown };
}

export interface YahooSearchResponse {
  quotes?: Array<{
    symbol: string;
    shortname?: string;
    longname?: string;
    exchange?: string;
    quoteType?: string;
  }>;
}
