import { parseEnumParam, parseNumberParam, parseOptionalUuid, parseUuidList } from '../common/query.js';
import { type Fuel, FUELS } from '../prices/fuels.js';
import { parseNearbyQuery, type NearbyQuery } from '../stations/nearby-query.js';
import type { RankingParams } from './ranking.js';

/** Cidades como aparecem nos postos (vêm do cadastro da ANP). */
export const CITIES = ['Cuiabá', 'Várzea Grande'] as const;
export type City = (typeof CITIES)[number];

export interface RankingQuery extends NearbyQuery, RankingParams {
  fuel: Fuel;
}

/** ?lat&lng&radius&fuel&liters&kmPerLiter — padrão: moto, 10 litros, 35 km/l. */
export function parseRankingQuery(query: Record<string, unknown>): RankingQuery {
  return {
    ...parseNearbyQuery(query),
    fuel: parseEnumParam(query.fuel, 'fuel', FUELS, 'gasolina'),
    liters: parseNumberParam(query.liters, 'liters', 1, 100, 10),
    kmPerLiter: parseNumberParam(query.kmPerLiter, 'kmPerLiter', 3, 80, 35),
  };
}

export interface InsightsFilter {
  days: number;
  city?: City;
  fuel?: Fuel;
  stationId?: string;
}

/** Filtros do painel: ?days (7 a 365, padrão 90) &city &fuel &stationId. */
export function parseInsightsFilter(query: Record<string, unknown>): InsightsFilter {
  return {
    days: parseNumberParam(query.days, 'days', 7, 365, 90),
    city: query.city ? parseEnumParam(query.city, 'city', CITIES) : undefined,
    fuel: query.fuel ? parseEnumParam(query.fuel, 'fuel', FUELS) : undefined,
    stationId: parseOptionalUuid(query.stationId, 'stationId'),
  };
}

export const TABLE_SORTS = ['price', 'name', 'date'] as const;
export const TABLE_PAGE_SIZE = 20;

export interface TableQuery {
  days: number;
  city?: City;
  fuel: Fuel;
  page: number;
  sort: (typeof TABLE_SORTS)[number];
}

export function parseTableQuery(query: Record<string, unknown>): TableQuery {
  const filter = parseInsightsFilter(query);
  return {
    days: filter.days,
    city: filter.city,
    fuel: filter.fuel ?? 'gasolina',
    page: parseNumberParam(query.page, 'page', 1, 1000, 1),
    sort: parseEnumParam(query.sort, 'sort', TABLE_SORTS, 'price'),
  };
}

/** ?ids=... opcional (quedas só dos favoritos). */
export function parseOptionalIds(raw: unknown): string[] | undefined {
  return raw === undefined || raw === '' ? undefined : parseUuidList(raw, 'ids', 50);
}
