import type { StationPrice } from './station.model'

export class StationPriceReportPayload {
  stationId!: string
  fuel!: FuelEnum
  /** R$ por litro (ou por m³ no GNV). */
  value!: number
}

export type StationPriceReportResponse = StationPrice

/**
 * POST /stations/:id/prices — o motorista informa o preço que viu na bomba.
 * Limite da API: 10 envios por minuto e 100 por dia, por IP (429 quando passa).
 */
export async function stationPriceReportService(payload: StationPriceReportPayload) {
  const { stationId, ...body } = payload
  return usePost<StationPriceReportResponse>(`stations/${encodeURIComponent(stationId)}/prices`, body)
}
