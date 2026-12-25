import { Module } from '@nestjs/common';
import { InstrumentsModule } from '../instruments/instruments.module';
import { WatchlistController } from './watchlist.controller';
import { WatchlistRepository } from './watchlist.repository';
import { WatchlistService } from './watchlist.service';

@Module({
  imports: [InstrumentsModule],
  controllers: [WatchlistController],
  providers: [WatchlistService, WatchlistRepository],
  exports: [WatchlistRepository],
})
export class WatchlistModule {}
