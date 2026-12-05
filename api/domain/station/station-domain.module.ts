import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { PriceCacheDomainModule } from '#domain/price-cache/price-cache-domain.module.js';
import { StationDomainService } from './station-domain.service.js';

@Module({
    imports: [ModelModule, PriceCacheDomainModule],
    providers: [StationDomainService],
    exports: [ModelModule, StationDomainService],
})
export class StationDomainModule {}
