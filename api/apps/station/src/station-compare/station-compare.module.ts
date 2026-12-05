import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { PriceCacheDomainModule } from '#domain/price-cache/price-cache-domain.module.js';
import { StationCompareController } from './station-compare.controller.js';
import { StationCompareService } from './station-compare.service.js';

@Module({
    imports: [ModelModule, PriceCacheDomainModule],
    controllers: [StationCompareController],
    providers: [StationCompareService],
})
export class StationCompareModule {}
