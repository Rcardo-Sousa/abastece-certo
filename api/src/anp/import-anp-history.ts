import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { AnpImportService } from './anp-import.service.js';

/**
 * Importa o histórico mensal de preços da ANP (dados reais) para os gráficos de
 * evolução. Uso: `npm run anp:history` (6 meses) ou `npm run anp:history -- 12`.
 * Rode depois de `npm run anp:import`, que liga os CNPJs aos postos.
 */
async function main() {
  const months = Number(process.argv[2] ?? 6);
  if (!Number.isInteger(months) || months < 1 || months > 24) {
    throw new Error('Informe de 1 a 24 meses.');
  }
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });
  try {
    const summary = await app.get(AnpImportService).runHistory(months);
    if (!summary) process.exitCode = 1;
  } finally {
    await app.close();
  }
}

await main();
