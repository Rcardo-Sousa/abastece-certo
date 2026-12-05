import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { PriceDomainService } from '#domain/price/price-domain.service.js';
import { PriceHistoryItem } from './price-history.js';
import type { PriceHistoryDto } from './price-history.dto.js';

@Injectable()
export class PriceHistoryService extends BaseService {
    constructor(private readonly priceDomainService: PriceDomainService) {
        super();
    }

    /** Média semanal por combustível no período. */
    async execute(payload: PriceHistoryDto): Promise<PriceHistoryItem[]> {
        const rows = await this.priceDomainService.weeklyHistory(payload);
        return plainToInstance(PriceHistoryItem, rows, { excludeExtraneousValues: true });
    }
}
