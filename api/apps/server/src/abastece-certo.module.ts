import { type DynamicModule, Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { CustomCacheModule } from '#lib/shared/custom-cache/custom-cache.module.js';
import { CustomConfigModule } from '#lib/shared/custom-config/custom-config.module.js';
import { CustomInterceptorModule } from '#lib/shared/custom-interceptor/custom-interceptor.module.js';
import { CustomStaticModule } from '#lib/shared/custom-static/custom-static.module.js';
import { isEnvProduction } from '#lib/utils/is-env-production.js';
import { DashboardModule } from '#apps/dashboard/src/dashboard.module.js';
import { HealthCheckModule } from '#apps/healthcheck/healthcheck.module.js';
import { JobModule } from '#apps/job/src/job.module.js';
import { PriceModule } from '#apps/price/src/price.module.js';
import { RankingModule } from '#apps/ranking/src/ranking.module.js';
import { SandboxModule } from '#apps/sandbox/src/sandbox.module.js';
import { StationModule } from '#apps/station/src/station.module.js';

function buildImports() {
    return [
        CustomConfigModule,
        CustomCacheModule,
        CustomInterceptorModule,
        ScheduleModule.forRoot(),
        // Usado só nas rotas com @UseGuards(ThrottlerGuard): envios dos motoristas.
        ThrottlerModule.forRoot([
            { name: 'minute', ttl: 60_000, limit: 10 },
            { name: 'day', ttl: 86_400_000, limit: 100 },
        ]),
        HealthCheckModule,
        StationModule,
        PriceModule,
        RankingModule,
        DashboardModule,
        JobModule,
        // Criar e apagar dados de teste: nunca em produção.
        isEnvProduction() ? undefined : SandboxModule,
        // Por último: em produção serve o site (Nuxt); localmente a pasta não existe.
        CustomStaticModule.register(),
    ].filter((module) => module !== undefined);
}

/** Módulo raiz: junta as áreas da API (apps), os jobs e a infraestrutura (libs/shared). */
@Module({})
export class AbasteceCertoModule {
    static register(): DynamicModule {
        return {
            module: AbasteceCertoModule,
            imports: buildImports(),
        };
    }
}
