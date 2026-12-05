import { Module } from '@nestjs/common';
import { StationDomainModule } from '#domain/station/station-domain.module.js';
import { StationHistoryController } from './station-history.controller.js';
import { StationHistoryService } from './station-history.service.js';

@Module({
    imports: [StationDomainModule],
    controllers: [StationHistoryController],
    providers: [StationHistoryService],
})
export class StationHistoryModule {}
