import { Controller, Get, Query } from '@nestjs/common';
import { StockService } from './stock.service.js';

// Primary actor (User) เรียกใช้ระบบผ่าน endpoint เหล่านี้
@Controller()
export class StockController {
  constructor(private readonly stockService: StockService) {}

  // GET /quote?symbol=AMD (ไม่ใส่ symbol = AMD)
  @Get('quote')
  getQuote(@Query('symbol') symbol?: string) {
    return this.stockService.getQuote(symbol);
  }

  // GET /quotes?symbols=AMD,NVDA,INTC
  @Get('quotes')
  getQuotes(@Query('symbols') symbols?: string) {
    return this.stockService.getQuotes(symbols);
  }

  // GET /history?symbol=AMD&range=1y&interval=1wk
  @Get('history')
  getHistory(
    @Query('symbol') symbol?: string,
    @Query('range') range?: string,
    @Query('interval') interval?: string,
  ) {
    return this.stockService.getHistory(symbol, range, interval);
  }

  // GET /search?q=advanced micro
  @Get('search')
  search(@Query('q') q?: string) {
    return this.stockService.search(q);
  }

  // GET /compare?symbols=NVDA,INTC&range=1mo  (AMD เทียบคู่แข่ง)
  @Get('compare')
  compare(@Query('symbols') symbols?: string, @Query('range') range?: string) {
    return this.stockService.compare(symbols, range);
  }

  // GET /news?q=AMD&count=10
  @Get('news')
  getNews(@Query('q') q?: string, @Query('count') count?: string) {
    return this.stockService.getNews(q, count);
  }
}
