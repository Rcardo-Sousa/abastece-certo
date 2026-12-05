import type { RequestOptions } from '~/services/@base/use-request'
import type { Station } from './station.model'

export class StationsBatchPayload {
  ids!: string[]
  /** Posição do motorista (opcional): com ela a API devolve a distância. */
  lat?: number
  lng?: number
}

export type StationsBatchResponse = Station[]

/** GET /stations/batch — postos pelos ids (favoritos, link direto para um posto). */
export async function stationsBatchService(payload: StationsBatchPayload, options?: RequestOptions) {
  if (payload.ids.length === 0) return { data: [] as StationsBatchResponse }
  return useGet<StationsBatchResponse>(
    'stations/batch',
    { ids: payload.ids, lat: payload.lat?.toFixed(6), lng: payload.lng?.toFixed(6) },
    options,
  )
}
