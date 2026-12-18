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
    search: vi
      .fn()
      .mockResolvedValue({
        quotes: [
          {
            symbol: 'AAPL',
            shortname: 'Apple Inc.',
            exchange: 'NMS',
            quoteType: 'EQUITY',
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
    expect(yahoo.getChart).toHaveBeenCalledWith('AAPL', '1d');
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
  });

  it('defaults range to 1mo', async () => {
    const h = await service.getHistory('AAPL', 'zzz');
    expect(h.range).toBe('1mo');
  });

  it('searches symbols', async () => {
    const s = await service.search('apple');
    expect(s.results[0]).toEqual({
      symbol: 'AAPL',
      name: 'Apple Inc.',
      exchange: 'NMS',
      type: 'EQUITY',
    });
  });

  it('requires a search query', async () => {
    await expect(service.search('  ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
