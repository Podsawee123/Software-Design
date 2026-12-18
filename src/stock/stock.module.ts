import { Module } from '@nestjs/common';
import { StockController } from './stock.controller.js';
import { StockService } from './stock.service.js';
import { YahooFinanceClient } from './yahoo-finance.client.js';

@Module({
  controllers: [StockController],
  providers: [StockService, YahooFinanceClient],
  exports: [StockService],
})
export class StockModule {}
