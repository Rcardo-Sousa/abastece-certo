import { fetchWithRetry, type FetchRetryOptions } from '../common/http.js';

/** Retângulo que cobre Cuiabá e Várzea Grande: sul, oeste, norte, leste. */
export const CUIABA_VG_BBOX = [-15.75, -56.25, -15.45, -55.9] as const;

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

export interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface StationInput {
  osmRef: string;
  name: string | null;
  brand: string | null;
  address: string | null;
  city: string | null;
  lat: number;
  lng: number;
}

export function buildFuelQuery(bbox: readonly number[]): string {
  const area = bbox.join(',');
  return `[out:json][timeout:60];(node["amenity"="fuel"](${area});way["amenity"="fuel"](${area}););out center tags;`;
}

function clean(value: string | undefined, maxLength: number): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

/** Converte um elemento do Overpass em posto; ignora o que não tem coordenada. */
export function toStationInput(element: OverpassElement): StationInput | null {
  const lat = element.lat ?? element.center?.lat;
  const lng = element.lon ?? element.center?.lon;
  if (lat === undefined || lng === undefined) return null;

  const tags = element.tags ?? {};
  const street = clean(tags['addr:street'], 250);
  const number = clean(tags['addr:housenumber'], 40);

  return {
    osmRef: `${element.type}/${element.id}`,
    name: clean(tags.name, 200),
    brand: clean(tags.brand, 100),
    address: street ? [street, number].filter(Boolean).join(', ') : null,
    city: clean(tags['addr:city'], 100),
    lat,
    lng,
  };
}

/**
 * Busca os postos no Overpass. Cada servidor recebe algumas tentativas (eles
 * oscilam com 502/504); se um desistir, tenta o próximo.
 */
export async function fetchFuelStations(
  bbox: readonly number[] = CUIABA_VG_BBOX,
  options: Pick<FetchRetryOptions, 'fetchFn' | 'wait'> = {},
): Promise<StationInput[]> {
  const body = new URLSearchParams({ data: buildFuelQuery(bbox) });
  const errors: string[] = [];

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetchWithRetry(endpoint, {
        ...options,
        method: 'POST',
        body,
        timeoutMs: 90_000,
      });
      const data = (await response.json()) as { elements: OverpassElement[] };
      return data.elements
        .map(toStationInput)
        .filter((s): s is StationInput => s !== null);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  throw new Error(`Overpass indisponível. ${errors.join(' | ')}`);
}
