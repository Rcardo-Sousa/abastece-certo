import { parseNumberParam } from '../common/query.js';

export const DEFAULT_RADIUS_METERS = 5_000;
export const MIN_RADIUS_METERS = 100;
export const MAX_RADIUS_METERS = 20_000;

export interface NearbyQuery {
  lat: number;
  lng: number;
  radius: number;
}

/** Valida ?lat=&lng=&radius= das buscas por posição (mapa e ranking). */
export function parseNearbyQuery(query: Record<string, unknown>): NearbyQuery {
  return {
    lat: parseNumberParam(query.lat, 'lat', -90, 90),
    lng: parseNumberParam(query.lng, 'lng', -180, 180),
    radius: parseNumberParam(
      query.radius,
      'radius',
      MIN_RADIUS_METERS,
      MAX_RADIUS_METERS,
      DEFAULT_RADIUS_METERS,
    ),
  };
}
