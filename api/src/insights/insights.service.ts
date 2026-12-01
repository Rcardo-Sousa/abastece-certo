import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import type { DataSource } from 'typeorm';
import { PriceCache } from '../cache/price-cache.service.js';
import type { Fuel, PriceSource } from '../prices/fuels.js';
import type { InsightsFilter, RankingQuery, TableQuery } from './insights-query.js';
import { TABLE_PAGE_SIZE } from './insights-query.js';
import {
  MAX_PRICE_AGE_DAYS,
  FRESH_PRICE_DAYS,
  rankStations,
  type RankingCandidate,
  type RankingResult,
} from './ranking.js';

/** Quanto tempo cada cálculo fica no Redis. Preço novo invalida antes disso. */
const TTL = { ranking: 120_000, insights: 300_000 } as const;
/** Queda que conta como "baixou": R$ 0,05 ou mais. */
const DROP_THRESHOLD = 0.049;

export interface PriceAverage {
  fuel: Fuel;
  average: number;
  stations: number;
}

export interface StationRef {
  id: string;
  name: string | null;
  value: number;
}

export interface FuelStats {
  fuel: Fuel;
  average: number;
  min: number;
  max: number;
  stations: number;
  cheapest: StationRef;
  priciest: StationRef;
}

export interface HistoryPoint {
  /** Segunda-feira da semana, "AAAA-MM-DD". */
  week: string;
  fuel: Fuel;
  average: number;
  min: number;
  max: number;
  stations: number;
}

export interface PriceDrop {
  id: string;
  name: string | null;
  city: string | null;
  fuel: Fuel;
  current: number;
  previous: number;
  diff: number;
  collectedOn: string;
  previousOn: string;
  source: PriceSource;
}

export interface Comparison {
  fuel: Fuel;
  value: number;
  /** Posição do posto entre os que têm preço no raio (1 = mais barato). */
  rank: number;
  total: number;
  radius: number;
  average: number;
  cheapest: StationRef & { distanceMeters: number };
}

export interface Dashboard {
  filter: InsightsFilter;
  totals: { stations: number; withPrice: number; fresh: number };
  fuels: FuelStats[];
  byCity: Array<{ city: string; stations: number; withPrice: number; average: number | null }>;
  history: HistoryPoint[];
  freshness: {
    lastAnpCollection: string | null;
    lastDriverReport: string | null;
    anpPrices: number;
    driverPrices: number;
  };
  drops: PriceDrop[];
}

export interface StationsTable {
  page: number;
  pageSize: number;
  total: number;
  rows: Array<{
    id: string;
    name: string | null;
    brand: string | null;
    city: string | null;
    value: number;
    collectedOn: string;
    source: PriceSource;
  }>;
}

/**
 * Último preço de cada posto/combustível no período, já filtrado.
 * Parâmetros: $1 dias, $2 cidade (ou nulo), $3 combustível (ou nulo).
 */
const LATEST_IN_PERIOD = `
  SELECT DISTINCT ON (p.station_id, p.fuel)
         p.station_id, p.fuel, p.value::float AS value, p.collected_on, p.source
    FROM prices p
    JOIN stations s ON s.id = p.station_id
   WHERE p.collected_on >= current_date - $1::int
     AND ($2::text IS NULL OR s.city = $2)
     AND ($3::text IS NULL OR p.fuel = $3)
   ORDER BY p.station_id, p.fuel, p.collected_on DESC, p.created_at DESC`;

@Injectable()
export class InsightsService {
  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly cache: PriceCache,
  ) {}

  /**
   * Ranking pelo custo real (ver ranking.ts). A posição é arredondada para ~100 m:
   * motoristas próximos dividem o mesmo resultado em cache.
   */
  ranking(q: RankingQuery): Promise<RankingResult> {
    const lat = Number(q.lat.toFixed(3));
    const lng = Number(q.lng.toFixed(3));
    const key = `ranking:${q.fuel}:${lat}:${lng}:${q.radius}:${q.liters}:${q.kmPerLiter}`;
    return this.cache.getOrSet(key, TTL.ranking, async () => {
      const candidates = (await this.db.query(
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
                   AND collected_on >= current_date - ${MAX_PRICE_AGE_DAYS}
                 ORDER BY collected_on DESC, created_at DESC LIMIT 1
           ) l ON true
          WHERE ST_DWithin(s.location, o.origin, $3)`,
        [lng, lat, q.radius, q.fuel],
      )) as RankingCandidate[];
      return rankStations(candidates, { liters: q.liters, kmPerLiter: q.kmPerLiter });
    });
  }

  /** Média da região por combustível: o preço mais recente de cada posto (até 15 dias) conta uma vez. */
  averages(): Promise<PriceAverage[]> {
    return this.cache.getOrSet('averages', TTL.insights, async () =>
      (await this.db.query(
        `SELECT fuel, round(avg(value)::numeric, 3)::float AS average, count(*)::int AS stations
           FROM (${LATEST_IN_PERIOD}) latest
          GROUP BY fuel ORDER BY fuel`,
        [MAX_PRICE_AGE_DAYS, null, null],
      )) as PriceAverage[],
    );
  }

  /** Como o preço do posto se compara com os postos com preço num raio; null sem preço recente. */
  compare(stationId: string, fuel: Fuel, radius: number): Promise<Comparison | null> {
    return this.cache.getOrSet(`compare:${stationId}:${fuel}:${radius}`, TTL.insights, async () => {
      const rows = (await this.db.query(
        `WITH me AS (SELECT location FROM stations WHERE id = $1),
         nearby AS (
           SELECT s.id, coalesce(s.name, s.brand) AS name,
                  round(ST_Distance(s.location, me.location))::int AS distance,
                  (SELECT value::float FROM prices
                    WHERE station_id = s.id AND fuel = $2
                      AND collected_on >= current_date - ${MAX_PRICE_AGE_DAYS}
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
      )) as Array<{ id: string; name: string | null; distance: number; value: number; rank: number; total: number; average: number }>;

      const me = rows.find((r) => r.id === stationId);
      const cheapest = rows[0];
      if (!me || !cheapest) return null;
      return {
        fuel,
        value: me.value,
        rank: me.rank,
        total: me.total,
        radius,
        average: me.average,
        cheapest: { id: cheapest.id, name: cheapest.name, value: cheapest.value, distanceMeters: cheapest.distance },
      };
    });
  }

  /** Média semanal por combustível no período (filtra cidade, combustível ou um posto). */
  history(f: InsightsFilter): Promise<HistoryPoint[]> {
    return this.cache.getOrSet(`history:${JSON.stringify(f)}`, TTL.insights, async () =>
      (await this.db.query(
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
        [f.days, f.city ?? null, f.fuel ?? null, f.stationId ?? null],
      )) as HistoryPoint[],
    );
  }

  /** Quedas de preço: o último preço do posto ficou R$ 0,05+ abaixo do anterior. */
  drops(f: InsightsFilter, ids?: string[], limit = 10): Promise<PriceDrop[]> {
    const key = `drops:${JSON.stringify(f)}:${ids?.join(',') ?? ''}:${limit}`;
    return this.cache.getOrSet(key, TTL.insights, async () =>
      (await this.db.query(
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
          WHERE cur.rn = 1 AND cur.value < prev.value - ${DROP_THRESHOLD}
          ORDER BY diff, cur.collected_on DESC
          LIMIT $5`,
        [f.days, f.city ?? null, f.fuel ?? null, ids ?? null, limit],
      )) as PriceDrop[],
    );
  }

  /** Tudo o que o painel mostra, de uma vez (um cache por combinação de filtros). */
  dashboard(f: InsightsFilter): Promise<Dashboard> {
    return this.cache.getOrSet(`dashboard:${JSON.stringify(f)}`, TTL.insights, async () => {
      const params = [f.days, f.city ?? null, f.fuel ?? null];

      const [totals] = (await this.db.query(
        `SELECT count(*)::int AS stations,
                count(*) FILTER (WHERE EXISTS (
                  SELECT 1 FROM prices p WHERE p.station_id = s.id
                    AND p.collected_on >= current_date - $1::int))::int AS "withPrice",
                count(*) FILTER (WHERE EXISTS (
                  SELECT 1 FROM prices p WHERE p.station_id = s.id
                    AND p.collected_on >= current_date - ${FRESH_PRICE_DAYS}))::int AS fresh
           FROM stations s WHERE ($2::text IS NULL OR s.city = $2)`,
        [f.days, f.city ?? null],
      )) as Array<Dashboard['totals']>;

      const fuels = (await this.db.query(
        `WITH latest AS (${LATEST_IN_PERIOD}),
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
        // Comparação entre combustíveis: sempre todos, mesmo com um combustível escolhido.
        [f.days, f.city ?? null, null],
      )) as FuelStats[];

      // Distribuição por cidade: sempre todas as cidades, com a média do combustível escolhido.
      const byCity = (await this.db.query(
        `WITH latest AS (${LATEST_IN_PERIOD})
         SELECT coalesce(s.city, 'Sem cidade') AS city, count(*)::int AS stations,
                count(l.station_id)::int AS "withPrice",
                round(avg(l.value)::numeric, 3)::float AS average
           FROM stations s
           LEFT JOIN latest l ON l.station_id = s.id AND l.fuel = coalesce($3::text, 'gasolina')
          GROUP BY 1 ORDER BY stations DESC`,
        [f.days, null, f.fuel ?? null],
      )) as Dashboard['byCity'];

      const [freshness] = (await this.db.query(
        `SELECT to_char(max(p.collected_on) FILTER (WHERE p.source = 'anp'), 'YYYY-MM-DD') AS "lastAnpCollection",
                max(p.created_at) FILTER (WHERE p.source = 'driver') AS "lastDriverReport",
                count(*) FILTER (WHERE p.source = 'anp')::int AS "anpPrices",
                count(*) FILTER (WHERE p.source = 'driver')::int AS "driverPrices"
           FROM prices p JOIN stations s ON s.id = p.station_id
          WHERE p.collected_on >= current_date - $1::int
            AND ($2::text IS NULL OR s.city = $2)
            AND ($3::text IS NULL OR p.fuel = $3)`,
        params,
      )) as Array<Omit<Dashboard['freshness'], 'lastDriverReport'> & { lastDriverReport: Date | null }>;

      return {
        filter: f,
        totals: totals ?? { stations: 0, withPrice: 0, fresh: 0 },
        fuels,
        byCity,
        history: await this.history({ days: f.days, city: f.city, fuel: f.fuel }),
        freshness: {
          lastAnpCollection: freshness?.lastAnpCollection ?? null,
          lastDriverReport: freshness?.lastDriverReport?.toISOString() ?? null,
          anpPrices: freshness?.anpPrices ?? 0,
          driverPrices: freshness?.driverPrices ?? 0,
        },
        drops: await this.drops(f),
      };
    });
  }

  /** Tabela paginada: último preço de cada posto no período, para um combustível. */
  stationsTable(q: TableQuery): Promise<StationsTable> {
    return this.cache.getOrSet(`table:${JSON.stringify(q)}`, TTL.insights, async () => {
      const order = {
        price: 'l.value ASC, name',
        name: 'name ASC NULLS LAST',
        date: 'l.collected_on DESC, l.value',
      }[q.sort];
      const rows = (await this.db.query(
        `WITH latest AS (${LATEST_IN_PERIOD})
         SELECT s.id, coalesce(s.name, s.brand) AS name, s.brand, s.city, l.value,
                to_char(l.collected_on, 'YYYY-MM-DD') AS "collectedOn", l.source,
                count(*) OVER ()::int AS total
           FROM latest l JOIN stations s ON s.id = l.station_id
          ORDER BY ${order}
          LIMIT ${TABLE_PAGE_SIZE} OFFSET $4`,
        [q.days, q.city ?? null, q.fuel, (q.page - 1) * TABLE_PAGE_SIZE],
      )) as Array<StationsTable['rows'][number] & { total: number }>;
      return {
        page: q.page,
        pageSize: TABLE_PAGE_SIZE,
        total: rows[0]?.total ?? 0,
        rows: rows.map(({ total: _total, ...row }) => row),
      };
    });
  }
}
