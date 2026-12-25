import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { type Instrument, InstrumentsRepository } from '../instruments/instruments.repository.js';
import { WatchlistRepository } from './watchlist.repository.js';

@Injectable()
export class WatchlistService {
  constructor(
    private readonly watchlist: WatchlistRepository,
    private readonly instruments: InstrumentsRepository,
  ) {}

  list(): Promise<Instrument[]> {
    return this.watchlist.findAll();
  }

  async add(symbol: string): Promise<Instrument> {
    const instrument = await this.instruments.findOne(symbol);
    if (!instrument) throw new NotFoundException(`Unknown symbol: ${symbol}`);

    const added = await this.watchlist.add(symbol);
    if (!added) throw new ConflictException(`${symbol} is already on the watchlist`);
    return instrument;
  }

  async remove(symbol: string): Promise<void> {
    const removed = await this.watchlist.remove(symbol);
    if (!removed) throw new NotFoundException(`${symbol} is not on the watchlist`);
  }
}
