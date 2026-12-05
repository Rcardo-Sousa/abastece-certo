import { Module } from '@nestjs/common';
import { GatewaysModule } from '#lib/gateways/gateways.module.js';
import { StationDomainModule } from '#domain/station/station-domain.module.js';
import { StationImportService } from './station-import.service.js';

@Module({
    imports: [GatewaysModule, StationDomainModule],
    providers: [StationImportService],
})
export class StationImportModule {}
