import type { StationRating } from './station.model'

export class StationRatePayload {
  stationId!: string
  /** De 1 a 5. */
  stars!: number
}

export type StationRateResponse = StationRating

/** POST /stations/:id/ratings — nota de 1 a 5 estrelas. Devolve a nova média. */
export async function stationRateService(payload: StationRatePayload) {
  const { stationId, ...body } = payload
  return usePost<StationRateResponse>(`stations/${encodeURIComponent(stationId)}/ratings`, body)
}
