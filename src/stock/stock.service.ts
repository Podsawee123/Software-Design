import { BadRequestException, Injectable } from '@nestjs/common';
import { YahooFinanceClient } from './yahoo-finance.client.js';
import {
  RANGES,
  type History,
  type Quote,
  type Range,
  type SearchResult,
} from './stock.types.js';

const SYMBOL_RE = /^[A-Za-z0-9.\-^=]{1,15}$/;

@Injectable()
export class StockService {
  constructor(private readonly yahoo: YahooFinanceClient) {}

  // Use case: Validate Symbol (ถูก include โดย Get Stock Quote และ Get Price History)
  validateSymbol(symbol: string | undefined): string {
    const s = (symbol ?? 'AAPL').trim().toUpperCase();
    if (!SYMBOL_RE.test(s)) throw new BadRequestException('Invalid symbol');
    return s;
  }

  // Use case: Choose Time Range (extend Get Price History) ถ้าไม่เลือกใช้ 1mo
  resolveRange(range: string | undefined): Range {
    return (RANGES as readonly string[]).includes(range ?? '')
      ? (range as Range)
      : '1mo';
  }

  // Use case: Get Stock Quote
  async getQuote(rawSymbol?: string): Promise<Quote> {
    const symbol = this.validateSymbol(rawSymbol);
    const { meta: m } = await this.yahoo.getChart(symbol, '1d');
    return {
      symbol: m.symbol,
      name: m.shortName ?? m.longName ?? null,
      currency: m.currency,
      exchange: m.exchangeName,
      price: m.regularMarketPrice,
      previousClose: m.chartPreviousClose ?? m.previousClose ?? null,
      dayHigh: m.regularMarketDayHigh ?? null,
      dayLow: m.regularMarketDayLow ?? null,
      time: new Date(m.regularMarketTime * 1000).toISOString(),
      source: 'Yahoo Finance',
    };
  }

  // Use case: Get Price History
  async getHistory(rawSymbol?: string, rawRange?: string): Promise<History> {
    const symbol = this.validateSymbol(rawSymbol);
    const range = this.resolveRange(rawRange);
    const r = await this.yahoo.getChart(symbol, range);
    const q = r.indicators.quote[0];
    const prices = (r.timestamp ?? [])
      .map((t, i) => ({
        date: new Date(t * 1000).toISOString().slice(0, 10),
        open: q.open[i],
        high: q.high[i],
        low: q.low[i],
        close: q.close[i],
        volume: q.volume[i],
      }))
      .filter((p) => p.close != null);
    return {
      symbol: r.meta.symbol,
      currency: r.meta.currency,
      range,
      prices,
      source: 'Yahoo Finance',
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
        exchange: x.exchange ?? null,
        type: x.quoteType ?? null,
      })),
      source: 'Yahoo Finance',
    };
  }
}
