import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  index() {
    return {
      name: 'Stock Price API (Yahoo Finance)',
      endpoints: [
        '/quote?symbol=AAPL',
        '/history?symbol=AAPL&range=1mo',
        '/search?q=apple',
      ],
    };
  }
}
