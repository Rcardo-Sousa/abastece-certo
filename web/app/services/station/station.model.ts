/**
 * Formato de um posto como a API devolve.
 * Espelho de api/src/stations/station.types.ts (e do app Flutter).
 */

/** O preço mais recente de um combustível no posto. */
export class StationPrice {
  fuel!: FuelEnum
  value!: number
  source!: PriceSourceEnum
  /** "AAAA-MM-DD": dia da coleta. */
  collectedOn!: string
  /** ISO 8601: quando o preço entrou no sistema (para "há 2 h"). */
  createdAt!: string
}

/** Nota dos motoristas. */
export class StationRating {
  /** Média de 1 a 5; null sem avaliações. */
  average!: number | null
  count!: number
}

/** Dados de cadastro do posto (busca, ranking, favoritos). */
export class StationSummary {
  id!: string
  name!: string | null
  brand!: string | null
  address!: string | null
  city!: string | null
  lat!: number
  lng!: number
}

/** Posto completo: cadastro + preços + avaliação. */
export class Station extends StationSummary {
  /** Distância até a referência da busca; null quando não houve referência. */
  distanceMeters!: number | null
  /** O mais recente de cada combustível (até 30 dias). */
  prices!: StationPrice[]
  rating!: StationRating
}

/** Um preço no histórico do posto. */
export class StationPricePoint {
  fuel!: FuelEnum
  value!: number
  source!: PriceSourceEnum
  collectedOn!: string
}
