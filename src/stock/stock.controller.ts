import { Controller, Get, Query } from '@nestjs/common';
import { StockService } from './stock.service.js';

// Primary actor (User) เรียกใช้ระบบผ่าน endpoint เหล่านี้
@Controller()
export class StockController {
  constructor(private readonly stockService: StockService) {}

  // GET /quote?symbol=AAPL
  @Get('quote')
  getQuote(@Query('symbol') symbol?: string) {
    return this.stockService.getQuote(symbol);
  }

  // GET /history?symbol=AAPL&range=1mo
  @Get('history')
  getHistory(@Query('symbol') symbol?: string, @Query('range') range?: string) {
    return this.stockService.getHistory(symbol, range);
  }

  // GET /search?q=apple
  @Get('search')
  search(@Query('q') q?: string) {
    return this.stockService.search(q);
  }
}
