import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { fetchFuelStations } from './overpass.js';
import { StationsService } from './stations.service.js';

/**
 * Importa os postos de Cuiabá e Várzea Grande do OpenStreetMap.
 * Uso: `npm run stations:import`. Pode rodar de novo: atualiza o que já existe.
 */
async function main() {
  const logger = new Logger('ImportStations');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    logger.log('Buscando postos no OpenStreetMap (Overpass)…');
    const stations = await fetchFuelStations();
    const count = await app.get(StationsService).upsertMany(stations);
    logger.log(`${count} postos importados ou atualizados.`);
  } finally {
    await app.close();
  }
}

await main();
