import { Module } from '@nestjs/common';
import { InstrumentsController } from './instruments.controller.js';
import { InstrumentsRepository } from './instruments.repository.js';

@Module({
  controllers: [InstrumentsController],
  providers: [InstrumentsRepository],
  exports: [InstrumentsRepository],
})
export class InstrumentsModule {}
