import type { RequestOptions } from '~/services/@base/use-request'
import type { StationSummary } from './station.model'

export class StationsSearchPayload {
  /** De 2 a 80 caracteres: nome, bandeira, endereço ou cidade. */
  q!: string
}

export type StationsSearchResponse = StationSummary[]

/** GET /stations/search — busca de postos pelo texto. */
export async function stationsSearchService(payload: StationsSearchPayload, options?: RequestOptions) {
  return useGet<StationsSearchResponse>('stations/search', payload, options)
}
