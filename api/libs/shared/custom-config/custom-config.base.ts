import './load-env.js';
import { NodeEnvEnum } from '#lib/model/enums/node-env.enum.js';
import { booleanEnv, optionalEnv } from './custom-config.helpers.js';

export class CustomConfigBase {
    nodeEnv: NodeEnvEnum;
    port: number;
    /** Origem liberada no CORS (o site em desenvolvimento roda na 5173). */
    corsOrigin: string;
    /** Documentação Swagger em /api. */
    enableSwagger: boolean;
}

export const customConfigBase = (): { base: CustomConfigBase } => {
    const nodeEnv = (optionalEnv('NODE_ENV') ?? NodeEnvEnum.DEVELOPMENT) as NodeEnvEnum;
    if (!Object.values(NodeEnvEnum).includes(nodeEnv)) {
        throw new Error(`NODE_ENV inválido: ${nodeEnv}`);
    }

    const port = Number(optionalEnv('PORT') ?? 3000);
    if (!Number.isInteger(port) || port <= 0 || port > 65535) {
        throw new Error(`PORT inválida: ${optionalEnv('PORT')}`);
    }

    return {
        base: {
            nodeEnv,
            port,
            corsOrigin: optionalEnv('CORS_ORIGIN') ?? 'http://localhost:5173',
            enableSwagger: booleanEnv('ENABLE_SWAGGER', true),
        },
    };
};
