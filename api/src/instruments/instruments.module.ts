import { Module } from '@nestjs/common';
import { InstrumentsController } from './instruments.controller';
import { InstrumentsRepository } from './instruments.repository';

@Module({
  controllers: [InstrumentsController],
  providers: [InstrumentsRepository],
  exports: [InstrumentsRepository],
})
export class InstrumentsModule {}
