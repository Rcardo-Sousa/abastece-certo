import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { customConfigAnp } from '#lib/shared/custom-config/custom-config.anp.js';
import { errorMessage } from '#lib/utils/error-message.js';
import { AnpImportService } from './anp-import.service.js';

/** Quando a última importação terminou (Redis, sobrevive a reinícios). */
const LAST_RUN_KEY = 'anp-import:last-run';
/** Menos que 24 h: o cron das 06:00 do dia seguinte nunca é bloqueado pela chave. */
const MIN_INTERVAL_MS = 20 * 60 * 60 * 1000;

@Injectable()
export class AnpImportJob {
    private readonly logger = new Logger(AnpImportJob.name);

    constructor(
        private readonly service: AnpImportService,
        @Inject(CACHE_MANAGER) private readonly cache: Cache,
    ) {}

    /**
     * No plano gratuito do Render a API dorme sem acesso e o cron das 06:00 se perde.
     * Ao acordar, importa se a última importação tem mais de 20 h. Chamado só pelo
     * `main.ts` (os comandos `npm run anp:*` não), sem esperar: os preços chegam em segundo plano.
     */
    catchUpAfterSleep(): void {
        if (!customConfigAnp().anp.importEnabled) return;
        void this.importIfOverdue();
    }

    /** Todo dia às 06:00 de Cuiabá. A ANP publica uma vez por semana; nos outros dias nada muda. */
    @Cron('0 6 * * *', { name: 'anp-import', timeZone: 'America/Cuiaba' })
    async run(): Promise<void> {
        if (!customConfigAnp().anp.importEnabled) return;
        await this.importNow();
    }

    private async importIfOverdue(): Promise<void> {
        if (await this.ranRecently()) return;
        this.logger.log('Importação da ANP atrasada (API estava parada): importando agora.');
        await this.importNow();
    }

    private async importNow(): Promise<void> {
        try {
            await this.service.execute();
            await this.cache.set(LAST_RUN_KEY, new Date().toISOString(), MIN_INTERVAL_MS);
        } catch (error) {
            // Uma falha da ANP não pode derrubar a API: registra e tenta de novo depois.
            this.logger.error(`Importação da ANP falhou: ${errorMessage(error)}`);
        }
    }

    /** Sem Redis, considera que não rodou: o lock no banco já impede importações simultâneas. */
    private async ranRecently(): Promise<boolean> {
        const lastRun = await this.cache.get<string>(LAST_RUN_KEY).catch(() => undefined);
        return Boolean(lastRun);
    }
}
