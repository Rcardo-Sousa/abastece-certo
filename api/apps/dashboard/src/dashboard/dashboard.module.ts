import { Module } from '@nestjs/common';
import { PriceDomainModule } from '#domain/price/price-domain.module.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
    imports: [PriceDomainModule],
    controllers: [DashboardController],
    providers: [DashboardService],
})
export class DashboardApiModule {}
