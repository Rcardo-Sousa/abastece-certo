import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { AnpImportService } from './anp-import.service.js';

/**
 * Importa à mão o cadastro e os preços da ANP (o mesmo que o job diário faz).
 * Uso: `npm run anp:import`. Rode `npm run stations:import` antes, na primeira vez,
 * para os postos do OpenStreetMap trazerem os nomes fantasia.
 */
async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });
  try {
    const summary = await app.get(AnpImportService).run();
    if (!summary) process.exitCode = 1;
  } finally {
    await app.close();
  }
}

await main();
