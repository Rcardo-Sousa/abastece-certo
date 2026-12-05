import { Injectable } from '@nestjs/common';
import { STATION_PRICE_MAX_AGE_DAYS } from '#lib/model/constants/price.constants.js';
import { STATION_MAX_RESULTS } from '#lib/model/constants/station.constants.js';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import type { StationInput } from '#lib/gateways/overpass/overpass-stations.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import type { StationDetailRow, StationNearbyInput, StationOrigin } from './station.domain.js';

/**
 * Regras de posto usadas por mais de uma ação: a consulta-base do mapa (dados, último
 * preço de cada combustível e avaliações) e a importação do OpenStreetMap.
 */
@Injectable()
export class StationDomainService {
    constructor(
        private readonly stationRepository: StationRepository,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {}

    /** Postos dentro do raio, do mais próximo para o mais distante. */
    findNearby({ lat, lng, radius }: StationNearbyInput): Promise<StationDetailRow[]> {
        return this.selectStations('ST_DWithin(s.location, o.origin, $3)', [radius], { lat, lng });
    }

    /** Postos pelos ids (favoritos); a distância vem quando a posição é informada. */
    findByIds(ids: string[], origin?: StationOrigin): Promise<StationDetailRow[]> {
        return this.selectStations('s.id = ANY($3::uuid[])', [ids], origin);
    }

    /** O posto existe? */
    exists(stationId: string): Promise<boolean> {
        return this.stationRepository.existsBy({ id: stationId });
    }

    /** Insere ou atualiza postos pela referência do OpenStreetMap, tudo ou nada. */
    async upsertFromOsm(inputs: StationInput[]): Promise<number> {
        await this.stationRepository.manager.transaction(async (manager) => {
            for (const station of inputs) {
                await manager.query(
                    `INSERT INTO stations (osm_ref, name, brand, address, city, location)
                     VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography)
                     ON CONFLICT (osm_ref) DO UPDATE SET
                       -- Posto já ligado à ANP: bandeira, endereço e cidade oficiais ficam.
                       name = COALESCE(EXCLUDED.name, stations.name),
                       brand = CASE WHEN stations.cnpj IS NULL THEN EXCLUDED.brand ELSE stations.brand END,
                       address = CASE WHEN stations.cnpj IS NULL THEN EXCLUDED.address ELSE stations.address END,
                       city = CASE WHEN stations.cnpj IS NULL THEN EXCLUDED.city ELSE stations.city END,
                       location = EXCLUDED.location,
                       updated_at = now()`,
                    [
                        station.osmRef,
                        station.name,
                        station.brand,
                        station.address,
                        station.city,
                        station.lng,
                        station.lat,
                    ],
                );
            }
        });
        await this.priceCacheDomainService.invalidate();
        return inputs.length;
    }

    /**
     * Consulta-base de postos: dados, último preço de cada combustível (até 30 dias)
     * e resumo das avaliações. `$1`/`$2` são a posição de referência (podem ser nulas);
     * o filtro `where` usa os parâmetros a partir de `$3`.
     */
    private selectStations(where: string, params: unknown[], origin?: StationOrigin): Promise<StationDetailRow[]> {
        return this.stationRepository.query(
            `SELECT s.id, s.name, s.brand, s.address, s.city,
                    ST_Y(s.location::geometry) AS lat,
                    ST_X(s.location::geometry) AS lng,
                    ST_Distance(s.location, o.origin) AS distance,
                    COALESCE(p.prices, '[]'::json) AS prices,
                    r.average AS rating_average,
                    r.count AS rating_count
               FROM stations s
              CROSS JOIN (
                    SELECT ST_SetSRID(ST_MakePoint($1::float8, $2::float8), 4326)::geography AS origin
               ) o
               LEFT JOIN LATERAL (
                    SELECT json_agg(json_build_object(
                             'fuel', latest.fuel,
                             'value', latest.value,
                             'source', latest.source,
                             'collectedOn', latest.collected_on,
                             'createdAt', latest.created_at
                           ) ORDER BY latest.fuel) AS prices
                      FROM (
                        SELECT DISTINCT ON (fuel) fuel, value, source, collected_on, created_at
                          FROM prices
                         WHERE station_id = s.id
                           AND collected_on >= current_date - ${STATION_PRICE_MAX_AGE_DAYS}
                         ORDER BY fuel, collected_on DESC, created_at DESC
                      ) latest
               ) p ON true
               LEFT JOIN LATERAL (
                    SELECT round(avg(stars), 1)::float AS average, count(*)::int AS count
                      FROM station_ratings WHERE station_id = s.id
               ) r ON true
              WHERE ${where}
              ORDER BY distance NULLS LAST, s.name
              LIMIT ${STATION_MAX_RESULTS}`,
            [origin?.lng ?? null, origin?.lat ?? null, ...params],
        );
    }
}
