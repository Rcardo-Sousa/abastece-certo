import { Module } from '@nestjs/common';
import { PriceCacheDomainService } from './price-cache-domain.service.js';

/** O Redis (CACHE_MANAGER) é global; este módulo só entrega o serviço de cache de preços. */
@Module({
    providers: [PriceCacheDomainService],
    exports: [PriceCacheDomainService],
})
export class PriceCacheDomainModule {}
