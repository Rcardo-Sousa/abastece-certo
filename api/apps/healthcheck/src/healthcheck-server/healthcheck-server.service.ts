import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { HealthCheckService, HealthIndicatorService, TypeOrmHealthIndicator } from '@nestjs/terminus';

/**
 * Tempo máximo de cada verificação. Neon e Upstash ficam nos EUA e fecham conexões ociosas:
 * reabrir (TCP + TLS + autenticação) a partir do Brasil leva 1,5–2,5 s. Com 1,5 s a rota dava 503 falso.
 */
const CHECK_TIMEOUT_MS = 5000;

@Injectable()
export class HealthcheckServerService {
    constructor(
        private readonly health: HealthCheckService,
        private readonly database: TypeOrmHealthIndicator,
        private readonly indicators: HealthIndicatorService,
        @Inject(CACHE_MANAGER) private readonly cache: Cache,
    ) {}

    /** Banco e Redis no ar? O Render usa esta rota para saber se a API subiu. */
    execute() {
        return this.health.check([
            () => this.database.pingCheck('database').withTimeout(CHECK_TIMEOUT_MS),
            () =>
                this.indicators
                    .check('redis')
                    .attempt(async () => {
                        await this.cache.set('health:ping', 'ok', 5_000);
                    })
                    .withTimeout(CHECK_TIMEOUT_MS),
        ]);
    }
}
