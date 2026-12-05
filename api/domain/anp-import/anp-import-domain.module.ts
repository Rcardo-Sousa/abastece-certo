import { Module } from '@nestjs/common';
import { GatewaysModule } from '#lib/gateways/gateways.module.js';
import { ModelModule } from '#lib/model/model.module.js';
import { PriceCacheDomainModule } from '#domain/price-cache/price-cache-domain.module.js';
import { AnpImportDomainService } from './anp-import-domain.service.js';

@Module({
    imports: [ModelModule, GatewaysModule, PriceCacheDomainModule],
    providers: [AnpImportDomainService],
    exports: [AnpImportDomainService],
})
export class AnpImportDomainModule {}
