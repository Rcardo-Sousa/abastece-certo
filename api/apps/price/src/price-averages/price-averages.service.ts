import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { PriceDomainService } from '#domain/price/price-domain.service.js';
import { PriceAveragesItem } from './price-averages.js';

@Injectable()
export class PriceAveragesService extends BaseService {
    constructor(private readonly priceDomainService: PriceDomainService) {
        super();
    }

    /** Média da região por combustível, com preços de até 15 dias. */
    async execute(): Promise<PriceAveragesItem[]> {
        const rows = await this.priceDomainService.averages();
        return plainToInstance(PriceAveragesItem, rows, { excludeExtraneousValues: true });
    }
}
