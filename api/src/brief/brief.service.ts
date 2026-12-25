import { Injectable, NotFoundException } from '@nestjs/common';
import { WatchlistRepository } from '../watchlist/watchlist.repository.js';
import { type BriefResponse, toCardResponse } from './brief.response.js';
import { buildBrief } from './build-brief.js';
import { PricesRepository } from './prices.repository.js';

@Injectable()
export class BriefService {
  constructor(
    private readonly prices: PricesRepository,
    private readonly watchlist: WatchlistRepository,
  ) {}

  async getBrief(requestedDate?: string): Promise<BriefResponse> {
    const date = await this.resolveDate(requestedDate);
    const instruments = await this.watchlist.findAll();
    const pricesBySymbol = await this.prices.findUpTo(
      date,
      instruments.map((instrument) => instrument.symbol),
    );
    const stocks = instruments.map((instrument) => ({
      ...instrument,
      prices: pricesBySymbol.get(instrument.symbol) ?? [],
    }));
    return { date, cards: buildBrief(stocks, date).map(toCardResponse) };
  }

  private async resolveDate(requestedDate?: string): Promise<string> {
    if (requestedDate) {
      if (await this.prices.hasDate(requestedDate)) return requestedDate;
      throw new NotFoundException(`No price data for ${requestedDate}`);
    }
    const latestDate = await this.prices.findLatestDate();
    if (!latestDate) throw new NotFoundException('No price data has been imported yet');
    return latestDate;
  }
}
