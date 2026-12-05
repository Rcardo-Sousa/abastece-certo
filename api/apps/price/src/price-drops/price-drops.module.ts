import { Module } from '@nestjs/common';
import { PriceDomainModule } from '#domain/price/price-domain.module.js';
import { PriceDropsController } from './price-drops.controller.js';
import { PriceDropsService } from './price-drops.service.js';

@Module({
    imports: [PriceDomainModule],
    controllers: [PriceDropsController],
    providers: [PriceDropsService],
})
export class PriceDropsModule {}
