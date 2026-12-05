import { createKeyv } from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CustomConfigRedis } from '../custom-config/custom-config.redis.js';
import { CustomConfigModule } from '../custom-config/custom-config.module.js';
import { errorMessage } from '#lib/utils/error-message.js';

const logger = new Logger('Cache');

/** Cache global no Redis: guarda por alguns minutos o ranking, o painel e as médias. */
@Global()
@Module({
    imports: [
        CacheModule.registerAsync({
            isGlobal: true,
            imports: [CustomConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const store = createKeyv(configService.getOrThrow<CustomConfigRedis>('redis').url);
                // Sem um listener de 'error', uma queda do Redis derruba o processo.
                // Com ele, a API continua no ar e o /api/health passa a indicar o problema.
                store.on('error', (error: unknown) => logger.error(`Falha no Redis: ${errorMessage(error)}`));
                return { stores: [store] };
            },
        }),
    ],
})
export class CustomCacheModule {}
