import type { Fuel, PriceSource } from '../prices/fuels.js';

export interface StationPrice {
  fuel: Fuel;
  value: number;
  source: PriceSource;
  /** "AAAA-MM-DD" */
  collectedOn: string;
  /** Quando o preço entrou no sistema (ISO 8601); usado para "há 2 h". */
  createdAt: string;
}

export interface StationRating {
  /** Média de 1 a 5, com uma casa; null sem avaliações. */
  average: number | null;
  count: number;
}

export interface StationSummary {
  id: string;
  name: string | null;
  brand: string | null;
  address: string | null;
  city: string | null;
  lat: number;
  lng: number;
}

export interface StationDetail extends StationSummary {
  /** Distância até o ponto de referência da busca; null quando não há referência. */
  distanceMeters: number | null;
  /** O preço mais recente de cada combustível, dos últimos 30 dias. */
  prices: StationPrice[];
  rating: StationRating;
}

export interface PricePoint {
  fuel: Fuel;
  value: number;
  source: PriceSource;
  collectedOn: string;
}
