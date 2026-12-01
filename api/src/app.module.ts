import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { AnpModule } from './anp/anp.module.js';
import { AppCacheModule } from './cache/cache.module.js';
import { validateEnv } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { InsightsModule } from './insights/insights.module.js';
import { StationsModule } from './stations/stations.module.js';
import { WebStaticModule } from './web-static.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    ScheduleModule.forRoot(),
    // Usado só nas rotas com @UseGuards(ThrottlerGuard): envio de preços por motoristas.
    ThrottlerModule.forRoot([
      { name: 'minute', ttl: 60_000, limit: 10 },
      { name: 'day', ttl: 86_400_000, limit: 100 },
    ]),
    DatabaseModule,
    AppCacheModule,
    HealthModule,
    StationsModule,
    InsightsModule,
    AnpModule,
    // Por último: em produção serve o Vue; localmente a pasta dist não existe.
    WebStaticModule.register(),
  ],
})
export class AppModule {}
