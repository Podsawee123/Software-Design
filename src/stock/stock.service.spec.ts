import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { StockService } from './stock.service.js';
import { YahooFinanceClient } from './yahoo-finance.client.js';

const chart = {
  meta: {
    symbol: 'AAPL',
    currency: 'USD',
    exchangeName: 'NMS',
    regularMarketPrice: 328.73,
    regularMarketTime: 1797541201,
    chartPreviousClose: 326.57,
    shortName: 'Apple Inc.',
  },
  timestamp: [1796999400, 1797258600],
  indicators: {
    quote: [
      {
        open: [1, 2],
        high: [4, 4],
        low: [1, 1],
        close: [3, null],
        volume: [5, 6],
      },
    ],
  },
};

describe('StockService', () => {
  let service: StockService;
  const yahoo = {
    getChart: vi.fn().mockResolvedValue(chart),
    search: vi.fn().mockResolvedValue({
      quotes: [
        {
          symbol: 'AAPL',
          shortname: 'Apple Inc.',
          exchange: 'NMS',
          exchDisp: 'NASDAQ',
          quoteType: 'EQUITY',
          sectorDisp: 'Technology',
          industryDisp: 'Consumer Electronics',
        },
      ],
      news: [
        {
          title: 'Apple news',
          publisher: 'AFP',
          link: 'https://x',
          providerPublishTime: 1797606135,
          relatedTickers: ['AAPL'],
        },
      ],
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockService,
        { provide: YahooFinanceClient, useValue: yahoo },
      ],
    }).compile();
    service = module.get<StockService>(StockService);
  });

  it('returns a quote', async () => {
    const q = await service.getQuote('aapl');
    expect(q).toMatchObject({
      symbol: 'AAPL',
      price: 328.73,
      previousClose: 326.57,
      currency: 'USD',
    });
    expect(q.change).toBeCloseTo(2.16, 2);
    expect(q.changePercent).toBeCloseTo(0.66, 2);
    expect(q.open).toBe(1);
    expect(yahoo.getChart).toHaveBeenCalledWith('AAPL', '1d');
  });

  it('returns many quotes and keeps per-symbol errors', async () => {
    const r = await service.getQuotes('AAPL, msft ,bad sym!');
    expect(r.count).toBe(3);
    expect(r.quotes[2]).toEqual({
      symbol: 'BAD SYM!',
      error: 'Invalid symbol',
    });
  });

  it('limits /quotes to 10 symbols', async () => {
    await expect(
      service.getQuotes('A,B,C,D,E,F,G,H,I,J,K'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('falls back to daily interval for long ranges', () => {
    expect(service.resolveInterval('5m', '1y')).toBe('1d');
    expect(service.resolveInterval('1wk', '5y')).toBe('1wk');
    expect(service.resolveInterval(undefined, '1d')).toBe('5m');
  });

  it('summarizes history', () => {
    const s = service.summarize([
      { date: 'a', open: 1, high: 12, low: 9, close: 10, volume: 100 },
      { date: 'b', open: 1, high: 13, low: 10, close: 11, volume: 300 },
    ]);
    expect(s).toMatchObject({
      count: 2,
      firstClose: 10,
      lastClose: 11,
      change: 1,
      changePercent: 10,
      highest: 13,
      lowest: 9,
      averageVolume: 200,
    });
  });

  it('returns news', async () => {
    const n = await service.getNews('AAPL', '5');
    expect(n.news[0]).toMatchObject({
      title: 'Apple news',
      publisher: 'AFP',
      relatedSymbols: ['AAPL'],
    });
    expect(yahoo.search).toHaveBeenLastCalledWith('AAPL', 0, 5);
  });

  it('rejects an invalid symbol', async () => {
    await expect(service.getQuote('bad sym!')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('returns history and drops empty days', async () => {
    const h = await service.getHistory('AAPL', '5d');
    expect(h.range).toBe('5d');
    expect(h.prices).toHaveLength(1);
    expect(h.interval).toBe('1d');
    expect(h.summary.count).toBe(1);
  });

  it('defaults range to 1mo', async () => {
    const h = await service.getHistory('AAPL', 'zzz');
    expect(h.range).toBe('1mo');
  });

  it('defaults to AMD', async () => {
    await service.getQuote();
    expect(yahoo.getChart).toHaveBeenLastCalledWith('AMD', '1d');
  });

  it('compares AMD with peers and ranks them', async () => {
    const r = await service.compare('NVDA,INTC');
    expect(r.main).toBe('AMD');
    expect(r.range).toBe('1mo');
    expect(r.ranking).toHaveLength(3);
    expect(r.ranking.map((x) => x.rank)).toEqual([1, 2, 3]);
  });

  it('builds the overview', async () => {
    const o = await service.overview();
    expect(o.stock.price).toBe(328.73);
    expect(o.latestNews).toHaveLength(1);
  });

  it('searches symbols', async () => {
    const s = await service.search('apple');
    expect(s.results[0]).toEqual({
      symbol: 'AAPL',
      name: 'Apple Inc.',
      exchange: 'NASDAQ',
      type: 'EQUITY',
      sector: 'Technology',
      industry: 'Consumer Electronics',
    });
  });

  it('requires a search query', async () => {
    await expect(service.search('  ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
