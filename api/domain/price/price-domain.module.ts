import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { PriceCacheDomainModule } from '#domain/price-cache/price-cache-domain.module.js';
import { PriceDomainService } from './price-domain.service.js';

@Module({
    imports: [ModelModule, PriceCacheDomainModule],
    providers: [PriceDomainService],
    exports: [ModelModule, PriceCacheDomainModule, PriceDomainService],
})
export class PriceDomainModule {}
