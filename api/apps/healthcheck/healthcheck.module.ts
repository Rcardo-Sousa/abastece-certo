import { Module } from '@nestjs/common';
import { HealthcheckServerModule } from './src/healthcheck-server/healthcheck-server.module.js';

@Module({
    imports: [HealthcheckServerModule],
})
export class HealthCheckModule {}
