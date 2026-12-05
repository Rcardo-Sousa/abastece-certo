import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { CACHE_TTL_RANKING_MS } from '#lib/model/constants/cache.constants.js';
import { RANKING_PRICE_MAX_AGE_DAYS } from '#lib/model/constants/price.constants.js';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import { RankingDomainService } from '#domain/ranking/ranking-domain.service.js';
import type { RankingCandidate } from '#domain/ranking/ranking.domain.js';
import { Ranking } from './ranking.js';
import type { RankingDto } from './ranking.dto.js';

@Injectable()
export class RankingService extends BaseService {
    constructor(
        private readonly stationRepository: StationRepository,
        private readonly rankingDomainService: RankingDomainService,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {
        super();
    }

    /**
     * Ranking pelo custo real (ver RankingDomainService). A posição é arredondada para
     * ~100 m: motoristas próximos dividem o mesmo resultado em cache.
     */
    async execute(payload: RankingDto): Promise<Ranking> {
        const lat = Number(payload.lat.toFixed(3));
        const lng = Number(payload.lng.toFixed(3));
        const { fuel, radius, liters, kmPerLiter } = payload;
        const key = `ranking:${fuel}:${lat}:${lng}:${radius}:${liters}:${kmPerLiter}`;

        const result = await this.priceCacheDomainService.getOrSet(key, CACHE_TTL_RANKING_MS, async () => {
            const candidates = await this.findCandidates(lat, lng, radius, fuel);
            return this.rankingDomainService.rank(candidates, { liters, kmPerLiter });
        });

        return plainToInstance(Ranking, result, { excludeExtraneousValues: true });
    }

    /** Postos no raio com o preço mais recente (até 15 dias) do combustível escolhido. */
    private findCandidates(lat: number, lng: number, radius: number, fuel: string): Promise<RankingCandidate[]> {
        return this.stationRepository.query(
            `SELECT s.id, s.name, s.brand, s.address, s.city,
                    ST_Y(s.location::geometry) AS lat, ST_X(s.location::geometry) AS lng,
                    round(ST_Distance(s.location, o.origin))::int AS "distanceMeters",
                    l.value::float AS price, l.source,
                    to_char(l.collected_on, 'YYYY-MM-DD') AS "collectedOn"
               FROM stations s
              CROSS JOIN (SELECT ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography AS origin) o
               JOIN LATERAL (
                    SELECT value, source, collected_on FROM prices
                     WHERE station_id = s.id AND fuel = $4
                       AND collected_on >= current_date - ${RANKING_PRICE_MAX_AGE_DAYS}
                     ORDER BY collected_on DESC, created_at DESC LIMIT 1
               ) l ON true
              WHERE ST_DWithin(s.location, o.origin, $3)`,
            [lng, lat, radius, fuel],
        );
    }
}
