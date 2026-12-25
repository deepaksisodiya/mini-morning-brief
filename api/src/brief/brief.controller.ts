import { Controller, Get, Query } from '@nestjs/common';
import { ParseOptionalDatePipe } from '../common/parse-date.pipe';
import type { BriefResponse } from './brief.response';
import { BriefService } from './brief.service';

@Controller('brief')
export class BriefController {
  constructor(private readonly brief: BriefService) {}

  @Get()
  get(@Query('date', ParseOptionalDatePipe) date?: string): Promise<BriefResponse> {
    return this.brief.getBrief(date);
  }
}
