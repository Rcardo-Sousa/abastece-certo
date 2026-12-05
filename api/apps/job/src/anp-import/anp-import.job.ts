import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { customConfigAnp } from '#lib/shared/custom-config/custom-config.anp.js';
import { errorMessage } from '#lib/utils/error-message.js';
import { AnpImportService } from './anp-import.service.js';

@Injectable()
export class AnpImportJob {
    private readonly logger = new Logger(AnpImportJob.name);

    constructor(private readonly service: AnpImportService) {}

    /** Todo dia às 06:00 de Cuiabá. A ANP publica uma vez por semana; nos outros dias nada muda. */
    @Cron('0 6 * * *', { name: 'anp-import', timeZone: 'America/Cuiaba' })
    async run(): Promise<void> {
        if (!customConfigAnp().anp.importEnabled) return;
        try {
            await this.service.execute();
        } catch (error) {
            // Uma falha da ANP não pode derrubar a API: registra e tenta amanhã.
            this.logger.error(`Importação da ANP falhou: ${errorMessage(error)}`);
        }
    }
}
