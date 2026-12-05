import type { RequestOptions } from '~/services/@base/use-request'

export class StationComparePayload {
  stationId!: string
  fuel!: FuelEnum
  /** Metros, de 500 a 20.000. Padrão: 3.000. */
  radius?: number
}

export class StationCompareResponse {
  fuel!: FuelEnum
  value!: number
  /** Posição do posto (1 = o mais barato). */
  rank!: number
  /** Quantos postos com preço no raio. */
  total!: number
  radius!: number
  average!: number
  cheapest!: { id: string; name: string | null; value: number; distanceMeters: number }
}

/**
 * GET /stations/:id/compare — como o posto se compara com os vizinhos com preço.
 * A API responde 404 quando o posto não tem preço recente do combustível.
 */
export async function stationCompareService(payload: StationComparePayload, options?: RequestOptions) {
  const { stationId, ...query } = payload
  return useGet<StationCompareResponse>(`stations/${encodeURIComponent(stationId)}/compare`, query, options)
}
