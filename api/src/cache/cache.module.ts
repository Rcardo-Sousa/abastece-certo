import { createKeyv } from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import { PriceCache } from './price-cache.service.js';

const logger = new Logger('Cache');

/** Cache global no Redis: guarda por alguns minutos o ranking, o painel e as médias. */
@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const store = createKeyv(config.get('REDIS_URL', { infer: true }));
        // Sem um listener de 'error', uma queda do Redis derruba o processo.
        // Com ele, a API continua no ar e o /api/health passa a indicar o problema.
        store.on('error', (error: unknown) => {
          logger.error(
            `Falha no Redis: ${error instanceof Error ? error.message : String(error)}`,
          );
        });
        return { stores: [store] };
      },
    }),
  ],
  providers: [PriceCache],
  exports: [PriceCache],
})
export class AppCacheModule {}
