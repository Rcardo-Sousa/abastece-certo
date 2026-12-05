import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { PriceDomainService } from '#domain/price/price-domain.service.js';
import { PriceDropsItem } from './price-drops.js';
import type { PriceDropsDto } from './price-drops.dto.js';

const DROPS_LIMIT = 20;

@Injectable()
export class PriceDropsService extends BaseService {
    constructor(private readonly priceDomainService: PriceDomainService) {
        super();
    }

    /** Quedas de preço recentes, as maiores primeiro. */
    async execute({ ids, ...filter }: PriceDropsDto): Promise<PriceDropsItem[]> {
        const rows = await this.priceDomainService.drops(filter, ids, DROPS_LIMIT);
        return plainToInstance(PriceDropsItem, rows, { excludeExtraneousValues: true });
    }
}
