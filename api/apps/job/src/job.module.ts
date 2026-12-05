import { Module } from '@nestjs/common';
import { AnpHistoryImportModule } from './anp-history-import/anp-history-import.module.js';
import { AnpImportModule } from './anp-import/anp-import.module.js';
import { StationImportModule } from './station-import/station-import.module.js';

/** Tarefas fora das requisições: importação diária da ANP (cron) e importações à mão. */
@Module({
    imports: [AnpImportModule, AnpHistoryImportModule, StationImportModule],
})
export class JobModule {}
