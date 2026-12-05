import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { CACHE_TTL_INSIGHTS_MS } from '#lib/model/constants/cache.constants.js';
import { DASHBOARD_TABLE_PAGE_SIZE } from '#lib/model/constants/dashboard.constants.js';
import { DashboardSortEnum } from '#lib/model/enums/dashboard-sort.enum.js';
import { PriceRepository } from '#lib/model/repositories/price.repository.js';
import { LATEST_PRICE_IN_PERIOD_SQL } from '#domain/price/latest-price-in-period.sql.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import { DashboardStations } from './dashboard-stations.js';
import type { DashboardStationsDto } from './dashboard-stations.dto.js';

/** ORDER BY de cada opção de ordenação (lista fechada: nada do usuário entra no SQL). */
const ORDER_BY: Record<DashboardSortEnum, string> = {
    [DashboardSortEnum.PRICE]: 'l.value ASC, name',
    [DashboardSortEnum.NAME]: 'name ASC NULLS LAST',
    [DashboardSortEnum.DATE]: 'l.collected_on DESC, l.value',
};

@Injectable()
export class DashboardStationsService extends BaseService {
    constructor(
        private readonly priceRepository: PriceRepository,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {
        super();
    }

    /** Tabela paginada: último preço de cada posto no período, para um combustível. */
    async execute({ days, city, fuel, page, sort }: DashboardStationsDto): Promise<DashboardStations> {
        const query = { days, city, fuel, page, sort };
        const table = await this.priceCacheDomainService.getOrSet(
            `table:${JSON.stringify(query)}`,
            CACHE_TTL_INSIGHTS_MS,
            async () => {
                const rows: Array<{ total: number }> = await this.priceRepository.query(
                    `WITH latest AS (${LATEST_PRICE_IN_PERIOD_SQL})
                     SELECT s.id, coalesce(s.name, s.brand) AS name, s.brand, s.city, l.value,
                            to_char(l.collected_on, 'YYYY-MM-DD') AS "collectedOn", l.source,
                            count(*) OVER ()::int AS total
                       FROM latest l JOIN stations s ON s.id = l.station_id
                      ORDER BY ${ORDER_BY[sort]}
                      LIMIT ${DASHBOARD_TABLE_PAGE_SIZE} OFFSET $4`,
                    [days, city ?? null, fuel, (page - 1) * DASHBOARD_TABLE_PAGE_SIZE],
                );
                return { page, pageSize: DASHBOARD_TABLE_PAGE_SIZE, total: rows[0]?.total ?? 0, rows };
            },
        );

        return plainToInstance(DashboardStations, table, { excludeExtraneousValues: true });
    }
}
