import { customConfigBase } from '#lib/shared/custom-config/custom-config.base.js';

/** Porta HTTP (PORT, padrão 3000). */
export function getAppPort(): number {
    return customConfigBase().base.port;
}
