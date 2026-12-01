import type { PriceSource } from '../prices/fuels.js';

/**
 * Metodologia do ranking ("onde vale a pena abastecer"):
 *
 * 1. Entram só postos com preço do combustível escolhido coletado há até
 *    MAX_PRICE_AGE_DAYS dias (ANP ou motorista). Preço velho não ranqueia.
 * 2. Para cada posto, o custo real do abastecimento é
 *      litros × preço  +  combustível gasto para ir e voltar até o posto
 *    onde o gasto do trajeto = (2 × distância em km ÷ km por litro) × preço.
 * 3. Ordena pelo custo real; empate, o mais perto primeiro.
 * 4. A economia é comparada com o posto com preço mais próximo de você:
 *    é o que você gastaria sem consultar o app.
 *
 * Litros e km/l vêm do motorista (veículo dele). O custo é uma estimativa
 * calculada com esses números, e é apresentado como estimativa.
 */
export const MAX_PRICE_AGE_DAYS = 15;
/** Até aqui o preço é considerado recente (confiança alta). */
export const FRESH_PRICE_DAYS = 7;

export interface RankingParams {
  /** Quanto o motorista vai abastecer, em litros (ou m³ no GNV). */
  liters: number;
  /** Consumo do veículo. */
  kmPerLiter: number;
}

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
  source: PriceSource;
  /** "AAAA-MM-DD" */
  collectedOn: string;
}

export interface RankedStation extends RankingCandidate {
  rank: number;
  /** Dias desde a coleta do preço. */
  ageDays: number;
  confidence: 'alta' | 'media';
  /** Litros gastos para ir e voltar até o posto. */
  tripLiters: number;
  tripCost: number;
  fillCost: number;
  totalCost: number;
  /** Quanto economiza em relação ao posto com preço mais próximo (negativo = gasta mais). */
  savings: number;
}

export interface RankingResult {
  params: RankingParams;
  /** O posto com preço mais próximo: a referência da economia. */
  reference: { id: string; name: string | null; totalCost: number; distanceMeters: number } | null;
  items: RankedStation[];
}

const cents = (value: number) => Math.round(value * 100) / 100;

/** Dias entre a data da coleta ("AAAA-MM-DD") e hoje, sem fuso deslocar o dia. */
export function ageInDays(collectedOn: string, today: Date): number {
  const [y = 0, m = 1, d = 1] = collectedOn.split('-').map(Number);
  const collected = Date.UTC(y, m - 1, d);
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.round((now - collected) / 86_400_000));
}

export function rankStations(
  candidates: RankingCandidate[],
  params: RankingParams,
  today: Date = new Date(),
): RankingResult {
  const scored = candidates
    .map((c) => {
      const ageDays = ageInDays(c.collectedOn, today);
      const tripLiters = (2 * c.distanceMeters) / 1000 / params.kmPerLiter;
      const tripCost = tripLiters * c.price;
      const fillCost = params.liters * c.price;
      return {
        ...c,
        ageDays,
        confidence: ageDays <= FRESH_PRICE_DAYS ? ('alta' as const) : ('media' as const),
        tripLiters: Math.round(tripLiters * 100) / 100,
        tripCost: cents(tripCost),
        fillCost: cents(fillCost),
        totalCost: cents(fillCost + tripCost),
      };
    })
    .filter((c) => c.ageDays <= MAX_PRICE_AGE_DAYS);

  if (scored.length === 0) return { params, reference: null, items: [] };

  const nearest = scored.reduce((a, b) => (b.distanceMeters < a.distanceMeters ? b : a));
  const items = scored
    .sort((a, b) => a.totalCost - b.totalCost || a.distanceMeters - b.distanceMeters)
    .map((c, i) => ({ ...c, rank: i + 1, savings: cents(nearest.totalCost - c.totalCost) }));

  return {
    params,
    reference: {
      id: nearest.id,
      name: nearest.name ?? nearest.brand,
      totalCost: nearest.totalCost,
      distanceMeters: nearest.distanceMeters,
    },
    items,
  };
}
