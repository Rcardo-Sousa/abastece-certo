import { runCli } from '../run-cli.js';
import { StationImportService } from './station-import.service.js';

/** Importa os postos do OpenStreetMap. Uso: `npm run stations:import`. */
await runCli(async (app) => (await app.get(StationImportService).execute()).count > 0);
