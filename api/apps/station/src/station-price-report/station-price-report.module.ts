import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { PriceCacheDomainModule } from '#domain/price-cache/price-cache-domain.module.js';
import { StationPriceReportController } from './station-price-report.controller.js';
import { StationPriceReportService } from './station-price-report.service.js';

@Module({
    imports: [ModelModule, PriceCacheDomainModule],
    controllers: [StationPriceReportController],
    providers: [StationPriceReportService],
})
export class StationPriceReportModule {}
