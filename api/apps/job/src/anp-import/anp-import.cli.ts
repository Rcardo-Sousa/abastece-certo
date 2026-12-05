import { runCli } from '../run-cli.js';
import { AnpImportService } from './anp-import.service.js';

/**
 * Importa à mão o cadastro e os preços da ANP (o mesmo que o job diário faz).
 * Uso: `npm run anp:import`. Na primeira vez, rode antes `npm run stations:import`
 * para os postos do OpenStreetMap trazerem os nomes fantasia.
 */
await runCli(async (app) => !(await app.get(AnpImportService).execute()).skipped);
