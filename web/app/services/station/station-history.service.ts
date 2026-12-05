import type { RequestOptions } from '~/services/@base/use-request'
import type { StationPricePoint } from './station.model'

export class StationHistoryPayload {
  stationId!: string
  /** De 7 a 365. Padrão: 180. */
  days?: number
}

export type StationHistoryResponse = StationPricePoint[]

/** GET /stations/:id/history — todos os preços do posto no período. */
export async function stationHistoryService(payload: StationHistoryPayload, options?: RequestOptions) {
  const { stationId, ...query } = payload
  return useGet<StationHistoryResponse>(`stations/${encodeURIComponent(stationId)}/history`, query, options)
}
