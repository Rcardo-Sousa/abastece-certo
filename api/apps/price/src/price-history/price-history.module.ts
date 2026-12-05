import { Module } from '@nestjs/common';
import { PriceDomainModule } from '#domain/price/price-domain.module.js';
import { PriceHistoryController } from './price-history.controller.js';
import { PriceHistoryService } from './price-history.service.js';

@Module({
    imports: [PriceDomainModule],
    controllers: [PriceHistoryController],
    providers: [PriceHistoryService],
})
export class PriceHistoryModule {}
