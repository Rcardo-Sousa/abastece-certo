import { Module } from '@nestjs/common';
import { AnpImportDomainModule } from '#domain/anp-import/anp-import-domain.module.js';
import { AnpHistoryImportService } from './anp-history-import.service.js';

@Module({
    imports: [AnpImportDomainModule],
    providers: [AnpHistoryImportService],
})
export class AnpHistoryImportModule {}
