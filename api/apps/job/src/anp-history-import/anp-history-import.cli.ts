import { runCli } from '../run-cli.js';
import { AnpHistoryImportService } from './anp-history-import.service.js';

/**
 * Importa o histórico mensal de preços da ANP. Uso: `npm run anp:history` (6 meses)
 * ou `npm run anp:history -- 12`. Rode depois de `npm run anp:import`.
 */
const months = Number(process.argv[2] ?? 6);
await runCli(async (app) => !(await app.get(AnpHistoryImportService).execute({ months })).skipped);
