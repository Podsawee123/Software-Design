import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  index() {
    return {
      name: 'Stock Price API (Yahoo Finance)',
      endpoints: [
        '/quote?symbol=AAPL',
        '/quotes?symbols=AAPL,MSFT,PTT.BK',
        '/history?symbol=AAPL&range=1y&interval=1wk',
        '/search?q=apple',
        '/news?q=AAPL&count=10',
      ],
    };
  }
}
