import type { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import type { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

/** Ponto de referência de uma busca (posição do motorista ou centro do mapa). */
export interface StationOrigin {
    lat: number;
    lng: number;
}

export interface StationNearbyInput extends StationOrigin {
    radius: number;
}

/** Último preço de um combustível, como sai do `json_agg` da consulta de postos. */
export interface StationLatestPriceRow {
    fuel: FuelEnum;
    value: number | string;
    source: PriceSourceEnum;
    collectedOn: string;
    createdAt: string;
}

/** Linha crua da consulta de postos; a classe de resposta da API dá o formato final. */
export interface StationDetailRow {
    id: string;
    name: string | null;
    brand: string | null;
    address: string | null;
    city: string | null;
    lat: number;
    lng: number;
    /** Metros até a referência; null quando a busca não tem referência. */
    distance: number | null;
    prices: StationLatestPriceRow[];
    rating_average: number | null;
    rating_count: number;
}
