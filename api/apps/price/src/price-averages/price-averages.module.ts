import { Module } from '@nestjs/common';
import { PriceDomainModule } from '#domain/price/price-domain.module.js';
import { PriceAveragesController } from './price-averages.controller.js';
import { PriceAveragesService } from './price-averages.service.js';

@Module({
    imports: [PriceDomainModule],
    controllers: [PriceAveragesController],
    providers: [PriceAveragesService],
})
export class PriceAveragesModule {}
