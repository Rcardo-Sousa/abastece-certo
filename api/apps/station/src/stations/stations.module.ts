import { Module } from '@nestjs/common';
import { StationDomainModule } from '#domain/station/station-domain.module.js';
import { StationsController } from './stations.controller.js';
import { StationsService } from './stations.service.js';

@Module({
    imports: [StationDomainModule],
    controllers: [StationsController],
    providers: [StationsService],
})
export class StationsModule {}
