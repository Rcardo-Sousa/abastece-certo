import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import type { Env } from '../config/env.js';
import { AnpImportService } from './anp-import.service.js';

@Injectable()
export class AnpScheduler {
  private readonly logger = new Logger(AnpScheduler.name);

  constructor(
    private readonly importer: AnpImportService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Todo dia às 06:00 de Cuiabá. A ANP publica uma vez por semana; o resto é no-op. */
  @Cron('0 6 * * *', { name: 'anp-import', timeZone: 'America/Cuiaba' })
  async importDaily(): Promise<void> {
    if (!this.config.get('ANP_IMPORT_ENABLED', { infer: true })) return;
    try {
      await this.importer.run();
    } catch (error) {
      // Uma falha da ANP não pode derrubar a API: registra e tenta amanhã.
      this.logger.error(
        `Importação da ANP falhou: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
