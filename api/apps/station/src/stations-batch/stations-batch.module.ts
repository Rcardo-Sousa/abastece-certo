import { Module } from '@nestjs/common';
import { StationDomainModule } from '#domain/station/station-domain.module.js';
import { StationsBatchController } from './stations-batch.controller.js';
import { StationsBatchService } from './stations-batch.service.js';

@Module({
    imports: [StationDomainModule],
    controllers: [StationsBatchController],
    providers: [StationsBatchService],
})
export class StationsBatchModule {}
