import { Module } from '@nestjs/common';
import { StationDomainModule } from '#domain/station/station-domain.module.js';
import { StationRateController } from './station-rate.controller.js';
import { StationRateService } from './station-rate.service.js';

@Module({
    imports: [StationDomainModule],
    controllers: [StationRateController],
    providers: [StationRateService],
})
export class StationRateModule {}
