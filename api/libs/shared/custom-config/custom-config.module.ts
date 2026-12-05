import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { customConfigAnp } from './custom-config.anp.js';
import { customConfigBase } from './custom-config.base.js';
import { customConfigDatabase } from './custom-config.database.js';
import { customConfigRedis } from './custom-config.redis.js';

/**
 * Lê e valida as variáveis de ambiente na inicialização: falta de DATABASE_URL ou
 * PORT inválida param a API na hora, em vez de quebrar no meio de uma requisição.
 */
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            ignoreEnvFile: true, // o .env já foi carregado por load-env.ts
            load: [customConfigBase, customConfigDatabase, customConfigRedis, customConfigAnp],
        }),
    ],
    exports: [ConfigModule],
})
export class CustomConfigModule {}
