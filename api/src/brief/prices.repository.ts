import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { DailyPrice } from './brief.types.js';

interface PriceRecord {
  symbol: string;
  date: string;
  close_paise: string;
  volume: string;
}

@Injectable()
export class PricesRepository {
  constructor(private readonly database: DatabaseService) {}

  async findLatestDate(): Promise<string | undefined> {
    const rows = await this.database.query<{ date: string | null }>(
      'SELECT max(trade_date)::text AS date FROM daily_prices',
    );
    return rows[0]?.date ?? undefined;
  }

  async hasDate(date: string): Promise<boolean> {
    const rows = await this.database.query(
      'SELECT 1 FROM daily_prices WHERE trade_date = $1 LIMIT 1',
      [date],
    );
    return rows.length > 0;
  }

  async findUpTo(date: string, symbols: string[]): Promise<Map<string, DailyPrice[]>> {
    const records = await this.database.query<PriceRecord>(
      `SELECT symbol, trade_date::text AS date, (close * 100)::bigint AS close_paise, volume
       FROM daily_prices
       WHERE trade_date <= $1 AND symbol = ANY($2)`,
      [date, symbols],
    );

    const pricesBySymbol = new Map<string, DailyPrice[]>(symbols.map((symbol) => [symbol, []]));
    for (const record of records) {
      pricesBySymbol.get(record.symbol)?.push({
        date: record.date,
        // PostgreSQL sends bigint as text because it can be larger than a JavaScript number.
        closePaise: Number(record.close_paise),
        volume: Number(record.volume),
      });
    }
    return pricesBySymbol;
  }
}
