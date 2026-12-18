export const RANGES = [
  '1d',
  '5d',
  '1mo',
  '3mo',
  '6mo',
  'ytd',
  '1y',
  '2y',
  '5y',
  '10y',
  'max',
] as const;
export type Range = (typeof RANGES)[number];

export const INTERVALS = [
  '5m',
  '15m',
  '30m',
  '1h',
  '1d',
  '1wk',
  '1mo',
] as const;
export type Interval = (typeof INTERVALS)[number];

export interface Quote {
  symbol: string;
  name: string | null;
  currency: string;
  exchange: string;
  price: number;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  open: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  exchangeName: string | null;
  type: string | null;
  timezone: string | null;
  time: string;
  source: 'Yahoo Finance';
}

export interface QuoteError {
  symbol: string;
  error: string;
}

export interface MultiQuote {
  count: number;
  quotes: Array<Quote | QuoteError>;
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

export interface HistorySummary {
  count: number;
  firstClose: number | null;
  lastClose: number | null;
  change: number | null;
  changePercent: number | null;
  highest: number | null;
  lowest: number | null;
  averageVolume: number | null;
}

export interface History {
  symbol: string;
  currency: string;
  range: Range;
  interval: Interval;
  summary: HistorySummary;
  prices: PricePoint[];
  source: 'Yahoo Finance';
}

export interface SearchItem {
  symbol: string;
  name: string | null;
  exchange: string | null;
  type: string | null;
  sector: string | null;
  industry: string | null;
}

export interface NewsItem {
  title: string;
  publisher: string | null;
  link: string;
  publishedAt: string | null;
  relatedSymbols: string[];
}

export interface NewsResult {
  query: string;
  count: number;
  news: NewsItem[];
  source: 'Yahoo Finance';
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
    regularMarketVolume?: number;
    fiftyTwoWeekHigh?: number;
    fiftyTwoWeekLow?: number;
    fullExchangeName?: string;
    instrumentType?: string;
    exchangeTimezoneName?: string;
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
    exchDisp?: string;
    quoteType?: string;
    sectorDisp?: string;
    industryDisp?: string;
  }>;
  news?: Array<{
    title: string;
    publisher?: string;
    link: string;
    providerPublishTime?: number;
    relatedTickers?: string[];
  }>;
}

export interface CompareRow {
  symbol: string;
  name: string | null;
  price: number;
  currency: string;
  dayChangePercent: number | null;
  periodChangePercent: number | null;
  rank: number;
}

export interface CompareResult {
  main: string;
  range: Range;
  mainRank: number | null;
  ranking: CompareRow[];
  errors: QuoteError[];
  source: 'Yahoo Finance';
}

export interface Overview {
  stock: Quote;
  last30Days: HistorySummary;
  latestNews: NewsItem[];
  source: 'Yahoo Finance';
}
