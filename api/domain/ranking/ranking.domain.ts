import type { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';
import type { RankingConfidenceEnum } from '#lib/model/enums/ranking-confidence.enum.js';

export interface RankingParams {
    /** Quanto o motorista vai abastecer, em litros (ou m³ no GNV). */
    liters: number;
    /** Consumo do veículo. */
    kmPerLiter: number;
}

/** Posto com preço recente do combustível escolhido, dentro do raio. */
export interface RankingCandidate {
    id: string;
    name: string | null;
    brand: string | null;
    address: string | null;
    city: string | null;
    lat: number;
    lng: number;
    distanceMeters: number;
    price: number;
    source: PriceSourceEnum;
    /** "AAAA-MM-DD" */
    collectedOn: string;
}

export interface RankedStation extends RankingCandidate {
    rank: number;
    /** Dias desde a coleta do preço. */
    ageDays: number;
    confidence: RankingConfidenceEnum;
    /** Litros gastos para ir e voltar até o posto. */
    tripLiters: number;
    tripCost: number;
    fillCost: number;
    totalCost: number;
    /** Quanto economiza em relação ao posto com preço mais próximo (negativo = gasta mais). */
    savings: number;
}

export interface RankingReference {
    id: string;
    name: string | null;
    totalCost: number;
    distanceMeters: number;
}

export interface RankingResult {
    params: RankingParams;
    /** O posto com preço mais próximo: a referência da economia. */
    reference: RankingReference | null;
    items: RankedStation[];
}
