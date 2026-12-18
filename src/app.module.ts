import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { StockModule } from './stock/stock.module.js';

@Module({
  imports: [StockModule],
  controllers: [AppController],
})
export class AppModule {}
