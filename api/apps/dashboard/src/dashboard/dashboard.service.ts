import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { CACHE_TTL_INSIGHTS_MS } from '#lib/model/constants/cache.constants.js';
import { FRESH_PRICE_DAYS } from '#lib/model/constants/price.constants.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { PriceRepository } from '#lib/model/repositories/price.repository.js';
import { LATEST_PRICE_IN_PERIOD_SQL } from '#domain/price/latest-price-in-period.sql.js';
import { PriceDomainService } from '#domain/price/price-domain.service.js';
import type { PriceFilter } from '#domain/price/price.domain.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import { Dashboard } from './dashboard.js';
import type { DashboardDto } from './dashboard.dto.js';

@Injectable()
export class DashboardService extends BaseService {
    constructor(
        private readonly priceRepository: PriceRepository,
        private readonly priceDomainService: PriceDomainService,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {
        super();
    }

    /** Tudo o que o painel mostra, de uma vez (um cache por combinação de filtros). */
    async execute(payload: DashboardDto): Promise<Dashboard> {
        const filter: PriceFilter = {
            days: payload.days,
            city: payload.city,
            fuel: payload.fuel,
            stationId: payload.stationId,
        };
        const dashboard = await this.priceCacheDomainService.getOrSet(
            `dashboard:${JSON.stringify(filter)}`,
            CACHE_TTL_INSIGHTS_MS,
            async () => ({
                filter,
                totals: await this.findTotals(filter),
                fuels: await this.findFuels(filter),
                byCity: await this.findByCity(filter),
                history: await this.priceDomainService.weeklyHistory({
                    days: filter.days,
                    city: filter.city,
                    fuel: filter.fuel,
                }),
                freshness: await this.findFreshness(filter),
                drops: await this.priceDomainService.drops(filter),
            }),
        );

        return plainToInstance(Dashboard, dashboard, { excludeExtraneousValues: true });
    }

    /** Postos no mapa, com preço no período e com preço recente (7 dias). */
    private async findTotals({ days, city }: PriceFilter) {
        const [totals] = await this.priceRepository.query(
            `SELECT count(*)::int AS stations,
                    count(*) FILTER (WHERE EXISTS (
                      SELECT 1 FROM prices p WHERE p.station_id = s.id
                        AND p.collected_on >= current_date - $1::int))::int AS "withPrice",
                    count(*) FILTER (WHERE EXISTS (
                      SELECT 1 FROM prices p WHERE p.station_id = s.id
                        AND p.collected_on >= current_date - ${FRESH_PRICE_DAYS}))::int AS fresh
               FROM stations s WHERE ($2::text IS NULL OR s.city = $2)`,
            [days, city ?? null],
        );
        return totals ?? { stations: 0, withPrice: 0, fresh: 0 };
    }

    /** Comparação entre combustíveis: sempre todos, mesmo com um combustível escolhido. */
    private findFuels({ days, city }: PriceFilter) {
        return this.priceRepository.query(
            `WITH latest AS (${LATEST_PRICE_IN_PERIOD_SQL}),
             ranked AS (
               SELECT l.*, coalesce(s.name, s.brand) AS name,
                      row_number() OVER (PARTITION BY l.fuel ORDER BY l.value ASC) AS low,
                      row_number() OVER (PARTITION BY l.fuel ORDER BY l.value DESC) AS high
                 FROM latest l JOIN stations s ON s.id = l.station_id
             )
             SELECT fuel,
                    round(avg(value)::numeric, 3)::float AS average,
                    min(value) AS min, max(value) AS max, count(*)::int AS stations,
                    (array_agg(json_build_object('id', station_id, 'name', name, 'value', value))
                       FILTER (WHERE low = 1))[1] AS cheapest,
                    (array_agg(json_build_object('id', station_id, 'name', name, 'value', value))
                       FILTER (WHERE high = 1))[1] AS priciest
               FROM ranked GROUP BY fuel ORDER BY fuel`,
            [days, city ?? null, null],
        );
    }

    /** Distribuição por cidade: sempre todas as cidades, com a média do combustível escolhido. */
    private findByCity({ days, fuel }: PriceFilter) {
        return this.priceRepository.query(
            `WITH latest AS (${LATEST_PRICE_IN_PERIOD_SQL})
             SELECT coalesce(s.city, 'Sem cidade') AS city, count(*)::int AS stations,
                    count(l.station_id)::int AS "withPrice",
                    round(avg(l.value)::numeric, 3)::float AS average
               FROM stations s
               LEFT JOIN latest l ON l.station_id = s.id AND l.fuel = coalesce($3::text, '${FuelEnum.GASOLINA}')
              GROUP BY 1 ORDER BY stations DESC`,
            [days, null, fuel ?? null],
        );
    }

    /** De quando são os dados: última coleta da ANP e último envio de motorista. */
    private async findFreshness({ days, city, fuel }: PriceFilter) {
        const [freshness] = await this.priceRepository.query(
            `SELECT to_char(max(p.collected_on) FILTER (WHERE p.source = 'anp'), 'YYYY-MM-DD') AS "lastAnpCollection",
                    max(p.created_at) FILTER (WHERE p.source = 'driver') AS "lastDriverReport",
                    count(*) FILTER (WHERE p.source = 'anp')::int AS "anpPrices",
                    count(*) FILTER (WHERE p.source = 'driver')::int AS "driverPrices"
               FROM prices p JOIN stations s ON s.id = p.station_id
              WHERE p.collected_on >= current_date - $1::int
                AND ($2::text IS NULL OR s.city = $2)
                AND ($3::text IS NULL OR p.fuel = $3)`,
            [days, city ?? null, fuel ?? null],
        );
        return {
            lastAnpCollection: freshness?.lastAnpCollection ?? null,
            lastDriverReport: freshness?.lastDriverReport ?? null,
            anpPrices: freshness?.anpPrices ?? 0,
            driverPrices: freshness?.driverPrices ?? 0,
        };
    }
}
