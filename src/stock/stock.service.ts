import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { YahooFinanceClient } from './yahoo-finance.client.js';
import {
  INTERVALS,
  RANGES,
  type History,
  type HistorySummary,
  type Interval,
  type CompareResult,
  type CompareRow,
  type MultiQuote,
  type Overview,
  type QuoteError,
  type NewsResult,
  type PricePoint,
  type Quote,
  type Range,
  type SearchResult,
} from './stock.types.js';

const SYMBOL_RE = /^[A-Za-z0-9.\-^=]{1,15}$/;
const MAX_SYMBOLS = 10;
export const MAIN_SYMBOL = 'AMD';
export const DEFAULT_PEERS = ['NVDA', 'INTC', 'QCOM', 'TSM'];
const INTRADAY: Interval[] = ['5m', '15m', '30m', '1h'];
const SHORT_RANGES: Range[] = ['1d', '5d', '1mo'];

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const price = (n: number | null | undefined) =>
  n == null ? null : round(n, 4);

@Injectable()
export class StockService {
  constructor(private readonly yahoo: YahooFinanceClient) {}

  // Use case: Validate Symbol (ถูก include โดย Get Stock Quote และ Get Price History)
  validateSymbol(symbol: string | undefined): string {
    const s = (symbol ?? MAIN_SYMBOL).trim().toUpperCase();
    if (!SYMBOL_RE.test(s)) throw new BadRequestException('Invalid symbol');
    return s;
  }

  // Use case: Choose Time Range (extend Get Price History) ถ้าไม่เลือกใช้ 1mo
  resolveRange(range: string | undefined): Range {
    return (RANGES as readonly string[]).includes(range ?? '')
      ? (range as Range)
      : '1mo';
  }

  // interval รายนาที/ชั่วโมงใช้ได้กับช่วงสั้นเท่านั้น (ข้อจำกัดของ Yahoo)
  resolveInterval(interval: string | undefined, range: Range): Interval {
    const i = (INTERVALS as readonly string[]).includes(interval ?? '')
      ? (interval as Interval)
      : undefined;
    if (!i) return range === '1d' ? '5m' : '1d';
    if (INTRADAY.includes(i) && !SHORT_RANGES.includes(range)) return '1d';
    return i;
  }

  // Use case: Get Stock Quote
  async getQuote(rawSymbol?: string): Promise<Quote> {
    const symbol = this.validateSymbol(rawSymbol);
    const r = await this.yahoo.getChart(symbol, '1d');
    const m = r.meta;
    const prev = m.chartPreviousClose ?? m.previousClose ?? null;
    const change = prev != null ? round(m.regularMarketPrice - prev, 4) : null;
    const opens = r.indicators.quote[0]?.open ?? [];
    return {
      symbol: m.symbol,
      name: m.shortName ?? m.longName ?? null,
      currency: m.currency,
      exchange: m.exchangeName,
      price: m.regularMarketPrice,
      previousClose: prev,
      change,
      changePercent: prev
        ? round(((m.regularMarketPrice - prev) / prev) * 100)
        : null,
      open: price(opens.find((o) => o != null)),
      dayHigh: m.regularMarketDayHigh ?? null,
      dayLow: m.regularMarketDayLow ?? null,
      volume: m.regularMarketVolume ?? null,
      fiftyTwoWeekHigh: m.fiftyTwoWeekHigh ?? null,
      fiftyTwoWeekLow: m.fiftyTwoWeekLow ?? null,
      exchangeName: m.fullExchangeName ?? null,
      type: m.instrumentType ?? null,
      timezone: m.exchangeTimezoneName ?? null,
      time: new Date(m.regularMarketTime * 1000).toISOString(),
      source: 'Yahoo Finance',
    };
  }

  // Use case: Compare Stocks (ดูราคาหลายตัวพร้อมกัน)
  async getQuotes(rawSymbols?: string): Promise<MultiQuote> {
    const list = [
      ...new Set(
        (rawSymbols ?? '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    ];
    if (list.length === 0)
      throw new BadRequestException('Missing ?symbols=AAPL,MSFT');
    if (list.length > MAX_SYMBOLS)
      throw new BadRequestException(`Max ${MAX_SYMBOLS} symbols`);
    const quotes = await Promise.all(
      list.map((s) =>
        this.getQuote(s).catch((e: unknown) => ({
          symbol: s.toUpperCase(),
          error: e instanceof HttpException ? e.message : 'Unknown error',
        })),
      ),
    );
    return { count: quotes.length, quotes, source: 'Yahoo Finance' };
  }

  // Use case: Get Price History
  async getHistory(
    rawSymbol?: string,
    rawRange?: string,
    rawInterval?: string,
  ): Promise<History> {
    const symbol = this.validateSymbol(rawSymbol);
    const range = this.resolveRange(rawRange);
    const interval = this.resolveInterval(rawInterval, range);
    const r = await this.yahoo.getChart(symbol, range, interval);
    const q = r.indicators.quote[0];
    const intraday = INTRADAY.includes(interval);
    const prices: PricePoint[] = (r.timestamp ?? [])
      .map((t, i) => {
        const iso = new Date(t * 1000).toISOString();
        return {
          date: intraday ? iso : iso.slice(0, 10),
          open: price(q.open[i]),
          high: price(q.high[i]),
          low: price(q.low[i]),
          close: price(q.close[i]),
          volume: q.volume[i],
        };
      })
      .filter((p) => p.close != null);
    return {
      symbol: r.meta.symbol,
      currency: r.meta.currency,
      range,
      interval,
      summary: this.summarize(prices),
      prices,
      source: 'Yahoo Finance',
    };
  }

  summarize(prices: PricePoint[]): HistorySummary {
    const closes = prices
      .map((p) => p.close)
      .filter((c): c is number => c != null);
    const highs = prices
      .map((p) => p.high)
      .filter((h): h is number => h != null);
    const lows = prices.map((p) => p.low).filter((l): l is number => l != null);
    const vols = prices
      .map((p) => p.volume)
      .filter((v): v is number => v != null);
    const first = closes[0] ?? null;
    const last = closes[closes.length - 1] ?? null;
    return {
      count: prices.length,
      firstClose: first,
      lastClose: last,
      change: first != null && last != null ? round(last - first, 4) : null,
      changePercent:
        first && last != null ? round(((last - first) / first) * 100) : null,
      highest: highs.length ? Math.max(...highs) : null,
      lowest: lows.length ? Math.min(...lows) : null,
      averageVolume: vols.length
        ? Math.round(vols.reduce((a, b) => a + b, 0) / vols.length)
        : null,
    };
  }

  // Use case: Search Stock Symbol
  async search(rawQuery?: string): Promise<SearchResult> {
    const query = (rawQuery ?? '').trim();
    if (!query) throw new BadRequestException('Missing ?q=');
    const data = await this.yahoo.search(query);
    return {
      query,
      results: (data.quotes ?? []).map((x) => ({
        symbol: x.symbol,
        name: x.shortname ?? x.longname ?? null,
        exchange: x.exchDisp ?? x.exchange ?? null,
        type: x.quoteType ?? null,
        sector: x.sectorDisp ?? null,
        industry: x.industryDisp ?? null,
      })),
      source: 'Yahoo Finance',
    };
  }

  // Use case: Compare with Competitors (AMD เทียบกับคู่แข่ง)
  async compare(
    rawSymbols?: string,
    rawRange?: string,
  ): Promise<CompareResult> {
    const range = this.resolveRange(rawRange ?? '1mo');
    const peers = rawSymbols
      ? rawSymbols
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      : DEFAULT_PEERS;
    const list = [...new Set([MAIN_SYMBOL, ...peers])];
    if (list.length > MAX_SYMBOLS)
      throw new BadRequestException(`Max ${MAX_SYMBOLS - 1} peers`);
    const rows = await Promise.all(
      list.map(async (s): Promise<CompareRow | QuoteError> => {
        try {
          const [q, h] = await Promise.all([
            this.getQuote(s),
            this.getHistory(s, range, '1d'),
          ]);
          return {
            symbol: q.symbol,
            name: q.name,
            price: q.price,
            currency: q.currency,
            dayChangePercent: q.changePercent,
            periodChangePercent: h.summary.changePercent,
            rank: 0,
          };
        } catch (e) {
          return {
            symbol: s,
            error: e instanceof HttpException ? e.message : 'Unknown error',
          };
        }
      }),
    );
    const ok = rows
      .filter((r): r is CompareRow => !('error' in r))
      .sort(
        (a, b) =>
          (b.periodChangePercent ?? -Infinity) -
          (a.periodChangePercent ?? -Infinity),
      );
    ok.forEach((r, i) => (r.rank = i + 1));
    const errors = rows.filter((r): r is QuoteError => 'error' in r);
    const main = ok.find((r) => r.symbol === MAIN_SYMBOL);
    return {
      main: MAIN_SYMBOL,
      range,
      mainRank: main?.rank ?? null,
      ranking: ok,
      errors,
      source: 'Yahoo Finance',
    };
  }

  // Use case: View AMD Overview (หน้าแรก)
  async overview(): Promise<Overview> {
    const [quote, history, news] = await Promise.all([
      this.getQuote(MAIN_SYMBOL),
      this.getHistory(MAIN_SYMBOL, '1mo', '1d'),
      this.getNews(MAIN_SYMBOL, '3'),
    ]);
    return {
      stock: quote,
      last30Days: history.summary,
      latestNews: news.news,
      source: 'Yahoo Finance',
    };
  }

  // Use case: Get Stock News
  async getNews(rawQuery?: string, rawCount?: string): Promise<NewsResult> {
    const query = (rawQuery ?? MAIN_SYMBOL).trim();
    if (!query) throw new BadRequestException('Missing ?q=');
    const n = Number(rawCount);
    const count = Number.isInteger(n) && n > 0 ? Math.min(n, 20) : 10;
    const data = await this.yahoo.search(query, 0, count);
    const news = (data.news ?? []).map((x) => ({
      title: x.title,
      publisher: x.publisher ?? null,
      link: x.link,
      publishedAt: x.providerPublishTime
        ? new Date(x.providerPublishTime * 1000).toISOString()
        : null,
      relatedSymbols: x.relatedTickers ?? [],
    }));
    return { query, count: news.length, news, source: 'Yahoo Finance' };
  }
}
