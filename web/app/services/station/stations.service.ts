import type { RequestOptions } from '~/services/@base/use-request'
import type { Station } from './station.model'

export class StationsPayload {
  lat!: number
  lng!: number
  /** Metros, de 100 a 20.000. */
  radius!: number
}

export type StationsResponse = Station[]

/** GET /stations — postos no raio, do mais próximo para o mais distante. */
export async function stationsService(payload: StationsPayload, options?: RequestOptions) {
  return useGet<StationsResponse>(
    'stations',
    {
      lat: payload.lat.toFixed(6),
      lng: payload.lng.toFixed(6),
      radius: Math.round(Math.min(Math.max(payload.radius, 100), MAP_MAX_RADIUS_METERS)),
    },
    options,
  )
}
