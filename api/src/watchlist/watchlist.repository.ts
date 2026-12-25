import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { Instrument } from '../instruments/instruments.repository.js';

@Injectable()
export class WatchlistRepository {
  constructor(private readonly database: DatabaseService) {}

  findAll(): Promise<Instrument[]> {
    return this.database.query(
      `SELECT symbol, name, sector
       FROM watchlist JOIN instruments USING (symbol)
       ORDER BY symbol`,
    );
  }

  /** Returns false when the stock was already on the watchlist. */
  async add(symbol: string): Promise<boolean> {
    const rows = await this.database.query(
      'INSERT INTO watchlist (symbol) VALUES ($1) ON CONFLICT DO NOTHING RETURNING symbol',
      [symbol],
    );
    return rows.length > 0;
  }

  /** Returns false when the stock was not on the watchlist. */
  async remove(symbol: string): Promise<boolean> {
    const rows = await this.database.query(
      'DELETE FROM watchlist WHERE symbol = $1 RETURNING symbol',
      [symbol],
    );
    return rows.length > 0;
  }
}
