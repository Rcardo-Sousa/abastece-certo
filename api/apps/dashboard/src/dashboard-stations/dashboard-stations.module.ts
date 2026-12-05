import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { PriceCacheDomainModule } from '#domain/price-cache/price-cache-domain.module.js';
import { DashboardStationsController } from './dashboard-stations.controller.js';
import { DashboardStationsService } from './dashboard-stations.service.js';

@Module({
    imports: [ModelModule, PriceCacheDomainModule],
    controllers: [DashboardStationsController],
    providers: [DashboardStationsService],
})
export class DashboardStationsModule {}
