import type { RequestOptions } from '~/services/@base/use-request'

export class PriceHistoryPayload {
  days!: number
  city?: CityEnum
  fuel?: FuelEnum
  stationId?: string
}

export class PriceHistoryItem {
  /** "AAAA-MM-DD": segunda-feira da semana. */
  week!: string
  fuel!: FuelEnum
  average!: number
  min!: number
  max!: number
  stations!: number
}

export type PriceHistoryResponse = PriceHistoryItem[]

/** GET /prices/history — média semanal (menor, maior e quantos postos). */
export async function priceHistoryService(payload: PriceHistoryPayload, options?: RequestOptions) {
  return useGet<PriceHistoryResponse>('prices/history', payload, options)
}
