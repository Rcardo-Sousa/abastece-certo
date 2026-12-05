import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { CACHE_TTL_INSIGHTS_MS } from '#lib/model/constants/cache.constants.js';
import { RANKING_PRICE_MAX_AGE_DAYS } from '#lib/model/constants/price.constants.js';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import { StationCompare } from './station-compare.js';
import type { StationCompareDto } from './station-compare.dto.js';

interface NearbyPriceRow {
    id: string;
    name: string | null;
    distance: number;
    value: number;
    rank: number;
    total: number;
    average: number;
}

@Injectable()
export class StationCompareService extends BaseService {
    constructor(
        private readonly stationRepository: StationRepository,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {
        super();
    }

    async execute(stationId: string, { fuel, radius }: StationCompareDto): Promise<StationCompare> {
        const comparison = await this.priceCacheDomainService.getOrSet(
            `compare:${stationId}:${fuel}:${radius}`,
            CACHE_TTL_INSIGHTS_MS,
            () => this.compare(stationId, fuel, radius),
        );
        if (!comparison) this.notFoundThrow('PRICE_NOT_FOUND');

        return plainToInstance(StationCompare, comparison, { excludeExtraneousValues: true });
    }

    /** Ordena os postos com preço no raio e acha a posição deste; null sem preço recente. */
    private async compare(stationId: string, fuel: string, radius: number) {
        const rows: NearbyPriceRow[] = await this.stationRepository.query(
            `WITH me AS (SELECT location FROM stations WHERE id = $1),
             nearby AS (
               SELECT s.id, coalesce(s.name, s.brand) AS name,
                      round(ST_Distance(s.location, me.location))::int AS distance,
                      (SELECT value::float FROM prices
                        WHERE station_id = s.id AND fuel = $2
                          AND collected_on >= current_date - ${RANKING_PRICE_MAX_AGE_DAYS}
                        ORDER BY collected_on DESC, created_at DESC LIMIT 1) AS value
                 FROM stations s, me
                WHERE ST_DWithin(s.location, me.location, $3)
             )
             SELECT id, name, distance, value,
                    rank() OVER (ORDER BY value)::int AS rank,
                    count(*) OVER ()::int AS total,
                    round(avg(value) OVER ()::numeric, 3)::float AS average
               FROM nearby WHERE value IS NOT NULL
              ORDER BY value, distance`,
            [stationId, fuel, radius],
        );

        const me = rows.find((row) => row.id === stationId);
        const cheapest = rows[0];
        if (!me || !cheapest) return null;

        return {
            fuel,
            value: me.value,
            rank: me.rank,
            total: me.total,
            radius,
            average: me.average,
            cheapest: {
                id: cheapest.id,
                name: cheapest.name,
                value: cheapest.value,
                distanceMeters: cheapest.distance,
            },
        };
    }
}
