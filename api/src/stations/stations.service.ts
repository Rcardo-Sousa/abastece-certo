import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import type { DataSource } from 'typeorm';
import { PriceCache } from '../cache/price-cache.service.js';
import type { ReportPriceInput } from '../prices/report-price.js';
import type { NearbyQuery } from './nearby-query.js';
import type { StationInput } from './overpass.js';
import type {
  PricePoint,
  StationDetail,
  StationPrice,
  StationRating,
  StationSummary,
} from './station.types.js';

const MAX_RESULTS = 200;
/** Preços mais antigos que isso não saem na API (o app ainda esmaece os de 15+ dias). */
const PRICE_MAX_AGE_DAYS = 30;

type StationRow = Omit<StationDetail, 'distanceMeters' | 'prices' | 'rating'> & {
  distance: number | null;
  rating_average: number | null;
  rating_count: number;
  prices: Array<Omit<StationPrice, 'value'> & { value: number | string }>;
};

@Injectable()
export class StationsService {
  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly cache: PriceCache,
  ) {}

  /** Postos dentro do raio, do mais próximo para o mais distante. */
  findNearby({ lat, lng, radius }: NearbyQuery): Promise<StationDetail[]> {
    return this.selectStations('ST_DWithin(s.location, o.origin, $3)', [radius], { lat, lng });
  }

  /** Postos pelos ids (favoritos); a distância vem quando a posição é informada. */
  findByIds(ids: string[], origin?: { lat: number; lng: number }): Promise<StationDetail[]> {
    return this.selectStations('s.id = ANY($3::uuid[])', [ids], origin);
  }

  /** Busca por nome, bandeira ou endereço, sem diferenciar acento ou caixa. */
  async search(text: string): Promise<StationSummary[]> {
    return (await this.db.query(
      `SELECT id, name, brand, address, city,
              ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng
         FROM stations
        WHERE unaccent(concat_ws(' ', name, brand, address, city)) ILIKE unaccent($1)
        ORDER BY name NULLS LAST
        LIMIT 8`,
      [`%${text.replace(/[%_\\]/g, '\\$&')}%`],
    )) as StationSummary[];
  }

  /** Todos os preços do posto no período, do mais antigo ao mais novo; null se o posto não existe. */
  async history(stationId: string, days: number): Promise<PricePoint[] | null> {
    const exists = (await this.db.query('SELECT 1 FROM stations WHERE id = $1', [stationId])) as unknown[];
    if (exists.length === 0) return null;
    const rows = (await this.db.query(
      `SELECT fuel, value::float AS value, source, to_char(collected_on, 'YYYY-MM-DD') AS "collectedOn"
         FROM prices
        WHERE station_id = $1 AND collected_on >= current_date - $2::int
        ORDER BY collected_on, fuel`,
      [stationId, days],
    )) as PricePoint[];
    return rows;
  }

  /**
   * Preço informado por um motorista. Um novo envio do mesmo combustível, no mesmo
   * posto e no mesmo dia, substitui o anterior. Devolve null se o posto não existe.
   */
  async reportPrice(stationId: string, { fuel, value }: ReportPriceInput): Promise<StationPrice | null> {
    const rows = (await this.db.query(
      `INSERT INTO prices (station_id, fuel, value, collected_on, source)
       SELECT id, $2, $3, (now() AT TIME ZONE 'America/Cuiaba')::date, 'driver'
         FROM stations WHERE id = $1
       ON CONFLICT (station_id, fuel, source, collected_on)
       DO UPDATE SET value = EXCLUDED.value, created_at = now()
       RETURNING fuel, value, source,
                 to_char(collected_on, 'YYYY-MM-DD') AS "collectedOn",
                 created_at AS "createdAt"`,
      [stationId, fuel, value],
    )) as Array<Omit<StationPrice, 'value' | 'createdAt'> & { value: string; createdAt: Date }>;

    const row = rows[0];
    if (!row) return null;
    await this.cache.invalidate();
    return { ...row, value: Number(row.value), createdAt: row.createdAt.toISOString() };
  }

  /** Registra uma avaliação e devolve o novo resumo; null se o posto não existe. */
  async rateStation(stationId: string, stars: number): Promise<StationRating | null> {
    const inserted = (await this.db.query(
      `INSERT INTO station_ratings (station_id, stars)
       SELECT id, $2 FROM stations WHERE id = $1
       RETURNING id`,
      [stationId, stars],
    )) as unknown[];
    if (inserted.length === 0) return null;
    const [summary] = (await this.db.query(
      `SELECT round(avg(stars), 1)::float AS average, count(*)::int AS count
         FROM station_ratings WHERE station_id = $1`,
      [stationId],
    )) as StationRating[];
    return summary ?? { average: null, count: 0 };
  }

  /** Insere ou atualiza postos pela referência do OpenStreetMap, tudo ou nada. */
  async upsertMany(inputs: StationInput[]): Promise<number> {
    await this.db.transaction(async (manager) => {
      for (const s of inputs) {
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
          [s.osmRef, s.name, s.brand, s.address, s.city, s.lng, s.lat],
        );
      }
    });
    await this.cache.invalidate();
    return inputs.length;
  }

  /**
   * Consulta-base de postos: dados, último preço de cada combustível (até 30 dias)
   * e resumo das avaliações. `$1`/`$2` são a posição de referência (podem ser nulas);
   * o filtro `where` usa os parâmetros a partir de `$3`.
   */
  private async selectStations(
    where: string,
    params: unknown[],
    origin?: { lat: number; lng: number },
  ): Promise<StationDetail[]> {
    const rows = (await this.db.query(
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
                     AND collected_on >= current_date - ${PRICE_MAX_AGE_DAYS}
                   ORDER BY fuel, collected_on DESC, created_at DESC
                ) latest
         ) p ON true
         LEFT JOIN LATERAL (
              SELECT round(avg(stars), 1)::float AS average, count(*)::int AS count
                FROM station_ratings WHERE station_id = s.id
         ) r ON true
        WHERE ${where}
        ORDER BY distance NULLS LAST, s.name
        LIMIT ${MAX_RESULTS}`,
      [origin?.lng ?? null, origin?.lat ?? null, ...params],
    )) as StationRow[];

    return rows.map(({ distance, prices, rating_average, rating_count, ...station }) => ({
      ...station,
      distanceMeters: distance === null ? null : Math.round(Number(distance)),
      prices: prices.map((price) => ({ ...price, value: Number(price.value) })),
      rating: { average: rating_average, count: rating_count },
    }));
  }
}
