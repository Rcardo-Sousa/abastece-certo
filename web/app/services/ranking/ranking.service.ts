import type { RequestOptions } from '~/services/@base/use-request'
import { StationSummary } from '~/services/station/station.model'

export class RankingPayload {
  lat!: number
  lng!: number
  radius!: number
  fuel!: FuelEnum
  liters!: number
  kmPerLiter!: number
}

export class RankingItem extends StationSummary {
  rank!: number
  distanceMeters!: number
  price!: number
  source!: PriceSourceEnum
  collectedOn!: string
  ageDays!: number
  confidence!: RankingConfidenceEnum
  tripLiters!: number
  tripCost!: number
  fillCost!: number
  totalCost!: number
  /** Economia em relação ao posto com preço mais próximo (negativo = gasta mais). */
  savings!: number
}

export class RankingResponse {
  params!: { liters: number; kmPerLiter: number }
  reference!: { id: string; name: string | null; totalCost: number; distanceMeters: number } | null
  items!: RankingItem[]
}

/** GET /ranking — postos pelo custo real (preço + ida e volta). As regras ficam na API. */
export async function rankingService(payload: RankingPayload, options?: RequestOptions) {
  return useGet<RankingResponse>(
    'ranking',
    { ...payload, lat: payload.lat.toFixed(5), lng: payload.lng.toFixed(5) },
    options,
  )
}
