// Secondary actor: Yahoo Finance
// Use case: Fetch Market Data
import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  YahooChartResponse,
  YahooChartResult,
  YahooSearchResponse,
} from './stock.types.js';

const BASE_URL = 'https://query1.finance.yahoo.com';
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (student-project)' };

@Injectable()
export class YahooFinanceClient {
  private async getJson<T>(url: string): Promise<T> {
    let res: Response;
    try {
      res = await fetch(url, { headers: HEADERS });
    } catch {
      throw new BadGatewayException('Cannot reach Yahoo Finance');
    }
    if (res.status === 404) {
      throw new NotFoundException('Symbol not found');
    }
    if (!res.ok) {
      throw new BadGatewayException(`Yahoo Finance responded ${res.status}`);
    }
    return (await res.json()) as T;
  }

  async getChart(
    symbol: string,
    range: string,
    interval = '1d',
  ): Promise<YahooChartResult> {
    const url = `${BASE_URL}/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}`;
    const data = await this.getJson<YahooChartResponse>(url);
    const result = data.chart?.result?.[0];
    if (!result) throw new NotFoundException(`Symbol not found: ${symbol}`);
    return result;
  }

  async search(
    q: string,
    quotesCount = 10,
    newsCount = 0,
  ): Promise<YahooSearchResponse> {
    const url = `${BASE_URL}/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=${quotesCount}&newsCount=${newsCount}`;
    return this.getJson<YahooSearchResponse>(url);
  }
}
