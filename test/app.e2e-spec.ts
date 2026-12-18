import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { YahooFinanceClient } from './../src/stock/yahoo-finance.client.js';

describe('Stock API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(YahooFinanceClient)
      .useValue({
        getChart: async () => ({
          meta: {
            symbol: 'AAPL',
            currency: 'USD',
            exchangeName: 'NMS',
            regularMarketPrice: 328.73,
            regularMarketTime: 1797541201,
          },
          timestamp: [1796999400],
          indicators: {
            quote: [
              { open: [1], high: [2], low: [1], close: [2], volume: [10] },
            ],
          },
        }),
        search: async () => ({
          quotes: [{ symbol: 'AAPL' }],
          news: [{ title: 't', link: 'https://x' }],
        }),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/quote (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/quote?symbol=AAPL')
      .expect(200);
    expect(res.body).toMatchObject({ symbol: 'AAPL', price: 328.73 });
  });

  it('/quote invalid symbol (GET)', () => {
    return request(app.getHttpServer())
      .get('/quote?symbol=bad%20sym!')
      .expect(400);
  });

  it('/history (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/history?symbol=AAPL&range=5d')
      .expect(200);
    expect(res.body.prices).toHaveLength(1);
  });

  it('/search (GET)', () => {
    return request(app.getHttpServer()).get('/search?q=apple').expect(200);
  });

  it('/ (GET) shows AMD overview', async () => {
    const res = await request(app.getHttpServer()).get('/').expect(200);
    expect(res.body.stock).toMatchObject({ price: 328.73 });
    expect(res.body.last30Days.count).toBe(1);
  });

  it('/compare (GET)', async () => {
    const res = await request(app.getHttpServer()).get('/compare').expect(200);
    expect(res.body.ranking.length).toBeGreaterThan(0);
  });

  it('/quotes (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/quotes?symbols=AAPL,MSFT')
      .expect(200);
    expect(res.body.count).toBe(2);
  });

  it('/news (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/news?q=AAPL')
      .expect(200);
    expect(res.body.news[0].title).toBe('t');
  });

  afterEach(async () => {
    await app.close();
  });
});
