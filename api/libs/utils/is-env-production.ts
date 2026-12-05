import { NodeEnvEnum } from '#lib/model/enums/node-env.enum.js';
import { customConfigBase } from '#lib/shared/custom-config/custom-config.base.js';

/** Produção (Render). Ferramentas de teste, como o sandbox, ficam desligadas. */
export function isEnvProduction(): boolean {
    return customConfigBase().base.nodeEnv === NodeEnvEnum.PRODUCTION;
}
