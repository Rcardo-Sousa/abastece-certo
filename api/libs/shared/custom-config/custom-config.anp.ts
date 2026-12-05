import './load-env.js';
import { booleanEnv, optionalEnv } from './custom-config.helpers.js';

export class CustomConfigAnp {
    /** Liga a importação diária de preços da ANP (06:00, horário de Cuiabá). */
    importEnabled: boolean;
    /** URLs dos CSVs da ANP. Vazio: procura os links na página da ANP. */
    csvUrls: string[];
}

export const customConfigAnp = (): { anp: CustomConfigAnp } => ({
    anp: {
        importEnabled: booleanEnv('ANP_IMPORT_ENABLED', false),
        csvUrls: (optionalEnv('ANP_CSV_URLS') ?? '')
            .split(',')
            .map((url) => url.trim())
            .filter(Boolean),
    },
});
