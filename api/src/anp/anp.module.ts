import { Module } from '@nestjs/common';
import { AnpImportService } from './anp-import.service.js';
import { AnpScheduler } from './anp.scheduler.js';

@Module({
  providers: [AnpImportService, AnpScheduler],
  exports: [AnpImportService],
})
export class AnpModule {}
