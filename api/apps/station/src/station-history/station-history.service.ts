import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { PriceRepository } from '#lib/model/repositories/price.repository.js';
import { StationDomainService } from '#domain/station/station-domain.service.js';
import { StationHistoryItem } from './station-history.js';
import type { StationHistoryDto } from './station-history.dto.js';

@Injectable()
export class StationHistoryService extends BaseService {
    constructor(
        private readonly priceRepository: PriceRepository,
        private readonly stationDomainService: StationDomainService,
    ) {
        super();
    }

    /** Todos os preços do posto no período, do mais antigo ao mais novo. */
    async execute(stationId: string, { days }: StationHistoryDto): Promise<StationHistoryItem[]> {
        if (!(await this.stationDomainService.exists(stationId))) this.notFoundThrow('STATION_NOT_FOUND');

        const rows: object[] = await this.priceRepository.query(
            `SELECT fuel, value::float AS value, source, to_char(collected_on, 'YYYY-MM-DD') AS "collectedOn"
               FROM prices
              WHERE station_id = $1 AND collected_on >= current_date - $2::int
              ORDER BY collected_on, fuel`,
            [stationId, days],
        );

        return plainToInstance(StationHistoryItem, rows, { excludeExtraneousValues: true });
    }
}
