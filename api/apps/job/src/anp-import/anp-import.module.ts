import { Module } from '@nestjs/common';
import { AnpImportDomainModule } from '#domain/anp-import/anp-import-domain.module.js';
import { AnpImportJob } from './anp-import.job.js';
import { AnpImportService } from './anp-import.service.js';

@Module({
    imports: [AnpImportDomainModule],
    providers: [AnpImportService, AnpImportJob],
})
export class AnpImportModule {}
