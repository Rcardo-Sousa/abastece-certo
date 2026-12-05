import type { RequestOptions } from '~/services/@base/use-request'

export class PriceDropsPayload {
  days!: number
  city?: CityEnum
  fuel?: FuelEnum
  /** Só desses postos (favoritos). */
  ids?: string[]
}

export class PriceDropsItem {
  id!: string
  name!: string | null
  city!: string | null
  fuel!: FuelEnum
  current!: number
  previous!: number
  /** Negativo: o preço caiu. */
  diff!: number
  collectedOn!: string
  previousOn!: string
  source!: PriceSourceEnum
}

export type PriceDropsResponse = PriceDropsItem[]

/** GET /prices/drops — quedas de preço recentes (último preço vs. anterior). */
export async function priceDropsService(payload: PriceDropsPayload, options?: RequestOptions) {
  if (payload.ids && payload.ids.length === 0) return { data: [] as PriceDropsResponse }
  return useGet<PriceDropsResponse>('prices/drops', payload, options)
}
