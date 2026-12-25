import { Module } from '@nestjs/common';
import { WatchlistModule } from '../watchlist/watchlist.module.js';
import { BriefController } from './brief.controller.js';
import { BriefService } from './brief.service.js';
import { PricesRepository } from './prices.repository.js';

@Module({
  imports: [WatchlistModule],
  controllers: [BriefController],
  providers: [BriefService, PricesRepository],
})
export class BriefModule {}
