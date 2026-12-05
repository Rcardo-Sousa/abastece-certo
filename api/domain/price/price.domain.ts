import type { CityEnum } from '#lib/model/enums/city.enum.js';
import type { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import type { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

/** Filtros do painel e dos históricos: período em dias e, opcionalmente, cidade, combustível ou um posto. */
export interface PriceFilter {
    days: number;
    city?: CityEnum;
    fuel?: FuelEnum;
    stationId?: string;
}

export interface PriceAverageRow {
    fuel: FuelEnum;
    average: number;
    stations: number;
}

export interface PriceHistoryRow {
    /** Segunda-feira da semana, "AAAA-MM-DD". */
    week: string;
    fuel: FuelEnum;
    average: number;
    min: number;
    max: number;
    stations: number;
}

export interface PriceDropRow {
    id: string;
    name: string | null;
    city: string | null;
    fuel: FuelEnum;
    current: number;
    previous: number;
    diff: number;
    collectedOn: string;
    previousOn: string;
    source: PriceSourceEnum;
}
