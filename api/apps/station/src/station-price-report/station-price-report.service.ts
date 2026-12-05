import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { PRICE_TIMEZONE } from '#lib/model/constants/price.constants.js';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';
import { PriceRepository } from '#lib/model/repositories/price.repository.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import { StationPriceReport } from './station-price-report.js';
import type { StationPriceReportDto } from './station-price-report.dto.js';

@Injectable()
export class StationPriceReportService extends BaseService {
    constructor(
        private readonly priceRepository: PriceRepository,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {
        super();
    }

    /**
     * Preço informado por um motorista. Um novo envio do mesmo combustível, no mesmo
     * posto e no mesmo dia (de Cuiabá), substitui o anterior.
     */
    async execute(stationId: string, { fuel, value }: StationPriceReportDto): Promise<StationPriceReport> {
        const [saved] = await this.priceRepository.query(
            `INSERT INTO prices (station_id, fuel, value, collected_on, source)
             SELECT id, $2, $3, (now() AT TIME ZONE '${PRICE_TIMEZONE}')::date, '${PriceSourceEnum.DRIVER}'
               FROM stations WHERE id = $1
             ON CONFLICT (station_id, fuel, source, collected_on)
             DO UPDATE SET value = EXCLUDED.value, created_at = now()
             RETURNING fuel, value, source,
                       to_char(collected_on, 'YYYY-MM-DD') AS "collectedOn",
                       created_at AS "createdAt"`,
            [stationId, fuel, value],
        );
        if (!saved) this.notFoundThrow('STATION_NOT_FOUND');

        await this.priceCacheDomainService.invalidate();
        return plainToInstance(StationPriceReport, saved, { excludeExtraneousValues: true });
    }
}
