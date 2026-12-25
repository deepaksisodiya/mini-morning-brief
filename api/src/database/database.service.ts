import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { attachDatabasePool } from '@vercel/functions';
import { Pool, type QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not set');
    this.pool = new Pool({ connectionString, max: 5 });
    // On Vercel, closes idle connections before the server is paused. Does nothing elsewhere.
    attachDatabasePool(this.pool);
    // Without a listener, a dropped idle connection would crash the whole process.
    this.pool.on('error', (error) => console.error('Idle database connection failed', error));
  }

  async query<Row extends QueryResultRow>(sql: string, values: unknown[] = []): Promise<Row[]> {
    const result = await this.pool.query<Row>(sql, values);
    return result.rows;
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
