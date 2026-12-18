import { Controller, Get } from '@nestjs/common';
import { StockService } from './stock/stock.service.js';

@Controller()
export class AppController {
  constructor(private readonly stockService: StockService) {}

  // GET /  เปิดแล้วเห็นข้อมูลหุ้น AMD เลย
  @Get()
  async index() {
    const overview = await this.stockService.overview();
    return {
      name: 'AMD Stock API (Yahoo Finance)',
      updatedAt: new Date().toISOString(),
      ...overview,
      endpoints: [
        '/quote',
        '/history?range=1y&interval=1wk',
        '/compare',
        '/news?count=10',
        '/quotes?symbols=AMD,NVDA,INTC',
        '/search?q=advanced micro',
      ],
    };
  }
}
