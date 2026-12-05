import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { validateOrThrow } from '#lib/utils/validate-or-throw.js';
import { AnpImportDomainService } from '#domain/anp-import/anp-import-domain.service.js';
import { AnpHistoryImport } from './anp-history-import.js';
import { AnpHistoryImportDto } from './anp-history-import.dto.js';

@Injectable()
export class AnpHistoryImportService extends BaseService {
    constructor(private readonly anpImportDomainService: AnpImportDomainService) {
        super();
    }

    /** Histórico mensal de preços da ANP (dados reais) para os gráficos de evolução. */
    async execute(payload: AnpHistoryImportDto): Promise<AnpHistoryImport> {
        const { months } = validateOrThrow(AnpHistoryImportDto, payload);
        const summary = await this.anpImportDomainService.runHistory(months);
        return plainToInstance(
            AnpHistoryImport,
            { skipped: summary === null, ...summary },
            { excludeExtraneousValues: true },
        );
    }
}
