import { Module } from '@nestjs/common';
import { WatchlistModule } from '../watchlist/watchlist.module';
import { BriefController } from './brief.controller';
import { BriefService } from './brief.service';
import { PricesRepository } from './prices.repository';

@Module({
  imports: [WatchlistModule],
  controllers: [BriefController],
  providers: [BriefService, PricesRepository],
})
export class BriefModule {}
