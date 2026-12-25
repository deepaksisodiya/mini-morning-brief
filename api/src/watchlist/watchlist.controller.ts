import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ParseSymbolPipe } from '../common/parse-symbol.pipe.js';
import type { Instrument } from '../instruments/instruments.repository.js';
import { WatchlistService } from './watchlist.service.js';

@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly watchlist: WatchlistService) {}

  @Get()
  list(): Promise<Instrument[]> {
    return this.watchlist.list();
  }

  @Post()
  add(@Body('symbol', ParseSymbolPipe) symbol: string): Promise<Instrument> {
    return this.watchlist.add(symbol);
  }

  @Delete(':symbol')
  @HttpCode(204)
  remove(@Param('symbol', ParseSymbolPipe) symbol: string): Promise<void> {
    return this.watchlist.remove(symbol);
  }
}
