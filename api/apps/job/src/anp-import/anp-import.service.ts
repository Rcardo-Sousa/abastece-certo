import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { AnpImportDomainService } from '#domain/anp-import/anp-import-domain.service.js';
import { AnpImport } from './anp-import.js';

@Injectable()
export class AnpImportService extends BaseService {
    constructor(private readonly anpImportDomainService: AnpImportDomainService) {
        super();
    }

    /** Cadastro da ANP → liga/cria postos → preços das últimas 4 semanas. */
    async execute(): Promise<AnpImport> {
        const summary = await this.anpImportDomainService.run();
        return plainToInstance(AnpImport, { skipped: summary === null, ...summary }, { excludeExtraneousValues: true });
    }
}
