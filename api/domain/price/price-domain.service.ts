import { Injectable } from '@nestjs/common';
import { CACHE_TTL_INSIGHTS_MS } from '#lib/model/constants/cache.constants.js';
import { PRICE_DROP_THRESHOLD, RANKING_PRICE_MAX_AGE_DAYS } from '#lib/model/constants/price.constants.js';
import { PriceRepository } from '#lib/model/repositories/price.repository.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import { LATEST_PRICE_IN_PERIOD_SQL } from './latest-price-in-period.sql.js';
import type { PriceAverageRow, PriceDropRow, PriceFilter, PriceHistoryRow } from './price.domain.js';

/** Agregações de preço usadas pelo painel, pela média da região e pelos favoritos. Tudo com cache. */
@Injectable()
export class PriceDomainService {
    constructor(
        private readonly priceRepository: PriceRepository,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {}

    /** Média da região por combustível: o preço mais recente de cada posto (até 15 dias) conta uma vez. */
    averages(): Promise<PriceAverageRow[]> {
        return this.priceCacheDomainService.getOrSet('averages', CACHE_TTL_INSIGHTS_MS, () =>
            this.priceRepository.query(
                `SELECT fuel, round(avg(value)::numeric, 3)::float AS average, count(*)::int AS stations
                   FROM (${LATEST_PRICE_IN_PERIOD_SQL}) latest
                  GROUP BY fuel ORDER BY fuel`,
                [RANKING_PRICE_MAX_AGE_DAYS, null, null],
            ),
        );
    }

    /** Média semanal por combustível no período (filtra cidade, combustível ou um posto). */
    weeklyHistory(filter: PriceFilter): Promise<PriceHistoryRow[]> {
        return this.priceCacheDomainService.getOrSet(
            `history:${JSON.stringify(this.cacheKeyOf(filter))}`,
            CACHE_TTL_INSIGHTS_MS,
            () =>
                this.priceRepository.query(
                    `SELECT to_char(date_trunc('week', p.collected_on), 'YYYY-MM-DD') AS week, p.fuel,
                            round(avg(p.value), 3)::float AS average,
                            min(p.value)::float AS min, max(p.value)::float AS max,
                            count(DISTINCT p.station_id)::int AS stations
                       FROM prices p JOIN stations s ON s.id = p.station_id
                      WHERE p.collected_on >= current_date - $1::int
                        AND ($2::text IS NULL OR s.city = $2)
                        AND ($3::text IS NULL OR p.fuel = $3)
                        AND ($4::uuid IS NULL OR p.station_id = $4)
                      GROUP BY 1, 2 ORDER BY 1, 2`,
                    [filter.days, filter.city ?? null, filter.fuel ?? null, filter.stationId ?? null],
                ),
        );
    }

    /** Quedas de preço: o último preço do posto ficou R$ 0,05+ abaixo do anterior. */
    drops(filter: PriceFilter, ids?: string[], limit = 10): Promise<PriceDropRow[]> {
        const key = `drops:${JSON.stringify(this.cacheKeyOf(filter))}:${ids?.join(',') ?? ''}:${limit}`;
        return this.priceCacheDomainService.getOrSet(key, CACHE_TTL_INSIGHTS_MS, () =>
            this.priceRepository.query(
                `WITH ranked AS (
                   SELECT p.station_id, p.fuel, p.value::float AS value, p.source,
                          to_char(p.collected_on, 'YYYY-MM-DD') AS collected_on,
                          row_number() OVER (PARTITION BY p.station_id, p.fuel
                                             ORDER BY p.collected_on DESC, p.created_at DESC) AS rn
                     FROM prices p JOIN stations s ON s.id = p.station_id
                    WHERE p.collected_on >= current_date - $1::int
                      AND ($2::text IS NULL OR s.city = $2)
                      AND ($3::text IS NULL OR p.fuel = $3)
                      AND ($4::uuid[] IS NULL OR p.station_id = ANY($4::uuid[]))
                 )
                 SELECT cur.station_id AS id, coalesce(s.name, s.brand) AS name, s.city, cur.fuel,
                        cur.value AS current, prev.value AS previous,
                        round((cur.value - prev.value)::numeric, 3)::float AS diff,
                        cur.collected_on AS "collectedOn", prev.collected_on AS "previousOn", cur.source
                   FROM ranked cur
                   JOIN ranked prev ON prev.station_id = cur.station_id AND prev.fuel = cur.fuel AND prev.rn = 2
                   JOIN stations s ON s.id = cur.station_id
                  WHERE cur.rn = 1 AND cur.value < prev.value - ${PRICE_DROP_THRESHOLD}
                  ORDER BY diff, cur.collected_on DESC
                  LIMIT $5`,
                [filter.days, filter.city ?? null, filter.fuel ?? null, ids ?? null, limit],
            ),
        );
    }

    /** Chave estável de cache: os mesmos filtros sempre na mesma ordem, sem campos vazios. */
    private cacheKeyOf({ days, city, fuel, stationId }: PriceFilter): PriceFilter {
        return { days, city, fuel, stationId };
    }
}
