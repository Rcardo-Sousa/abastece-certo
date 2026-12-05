import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { ModelModule } from '#lib/model/model.module.js';
import { HealthcheckServerController } from './healthcheck-server.controller.js';
import { HealthcheckServerService } from './healthcheck-server.service.js';

@Module({
    imports: [ModelModule, TerminusModule],
    controllers: [HealthcheckServerController],
    providers: [HealthcheckServerService],
})
export class HealthcheckServerModule {}
