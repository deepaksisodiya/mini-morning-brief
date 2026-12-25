import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

export interface Instrument {
  symbol: string;
  name: string;
  sector: string;
}

@Injectable()
export class InstrumentsRepository {
  constructor(private readonly database: DatabaseService) {}

  findAll(): Promise<Instrument[]> {
    return this.database.query('SELECT symbol, name, sector FROM instruments ORDER BY symbol');
  }

  async findOne(symbol: string): Promise<Instrument | undefined> {
    const rows = await this.database.query<Instrument>(
      'SELECT symbol, name, sector FROM instruments WHERE symbol = $1',
      [symbol],
    );
    return rows[0];
  }
}
