import { Controller, Get, Query } from '@nestjs/common';
import { ParseOptionalDatePipe } from '../common/parse-date.pipe.js';
import type { BriefResponse } from './brief.response.js';
import { BriefService } from './brief.service.js';

@Controller('brief')
export class BriefController {
  constructor(private readonly brief: BriefService) {}

  @Get()
  get(@Query('date', ParseOptionalDatePipe) date?: string): Promise<BriefResponse> {
    return this.brief.getBrief(date);
  }
}
