/** Tipos das respostas da API (mesmos nomes da API NestJS e do app Flutter). */

export type Fuel = 'gasolina' | 'gasolina_aditivada' | 'etanol' | 'diesel' | 'diesel_s10' | 'gnv'
export type PriceSource = 'anp' | 'driver'
export type City = 'Cuiabá' | 'Várzea Grande'

export interface StationPrice {
  fuel: Fuel
  value: number
  source: PriceSource
  /** "AAAA-MM-DD" */
  collectedOn: string
  /** ISO 8601: quando o preço entrou no sistema. */
  createdAt: string
}

export interface StationRating {
  /** Média de 1 a 5; null sem avaliações. */
  average: number | null
  count: number
}

export interface StationSummary {
  id: string
  name: string | null
  brand: string | null
  address: string | null
  city: string | null
  lat: number
  lng: number
}

export interface Station extends StationSummary {
  /** Distância até a referência da busca; null quando não houve referência. */
  distanceMeters: number | null
  /** O mais recente de cada combustível (até 30 dias). */
  prices: StationPrice[]
  rating: StationRating
}

export interface PricePoint {
  fuel: Fuel
  value: number
  source: PriceSource
  collectedOn: string
}

export interface PriceAverage {
  fuel: Fuel
  average: number
  stations: number
}

export interface RankedStation extends StationSummary {
  rank: number
  distanceMeters: number
  price: number
  source: PriceSource
  collectedOn: string
  ageDays: number
  confidence: 'alta' | 'media'
  tripLiters: number
  tripCost: number
  fillCost: number
  totalCost: number
  /** Economia em relação ao posto com preço mais próximo (negativo = gasta mais). */
  savings: number
}

export interface RankingResult {
  params: { liters: number; kmPerLiter: number }
  reference: { id: string; name: string | null; totalCost: number; distanceMeters: number } | null
  items: RankedStation[]
}

export interface StationRef {
  id: string
  name: string | null
  value: number
}

export interface Comparison {
  fuel: Fuel
  value: number
  rank: number
  total: number
  radius: number
  average: number
  cheapest: StationRef & { distanceMeters: number }
}

export interface HistoryPoint {
  week: string
  fuel: Fuel
  average: number
  min: number
  max: number
  stations: number
}

export interface PriceDrop {
  id: string
  name: string | null
  city: string | null
  fuel: Fuel
  current: number
  previous: number
  diff: number
  collectedOn: string
  previousOn: string
  source: PriceSource
}

export interface FuelStats {
  fuel: Fuel
  average: number
  min: number
  max: number
  stations: number
  cheapest: StationRef
  priciest: StationRef
}

export interface InsightsFilter {
  days: number
  city?: City
  fuel?: Fuel
  stationId?: string
}

export interface Dashboard {
  filter: InsightsFilter
  totals: { stations: number; withPrice: number; fresh: number }
  fuels: FuelStats[]
  byCity: Array<{ city: string; stations: number; withPrice: number; average: number | null }>
  history: HistoryPoint[]
  freshness: {
    lastAnpCollection: string | null
    lastDriverReport: string | null
    anpPrices: number
    driverPrices: number
  }
  drops: PriceDrop[]
}

export interface StationsTable {
  page: number
  pageSize: number
  total: number
  rows: Array<{
    id: string
    name: string | null
    brand: string | null
    city: string | null
    value: number
    collectedOn: string
    source: PriceSource
  }>
}
