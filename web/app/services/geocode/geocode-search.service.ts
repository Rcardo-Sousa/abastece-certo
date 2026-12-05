import type { RequestOptions } from '~/services/@base/use-request'

/**
 * Busca de endereço pelo Nominatim (OpenStreetMap), limitada a Cuiabá e Várzea Grande.
 * Política de uso: no máximo 1 busca por segundo e com atribuição — a tela só chama
 * depois de o motorista parar de digitar (debounce).
 */
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org'
/** oeste, norte, leste, sul */
const VIEWBOX = '-56.25,-15.45,-55.9,-15.75'

export class GeocodeSearchPayload {
  q!: string
}

export class GeocodeSearchItem {
  label!: string
  lat!: number
  lng!: number
}

export type GeocodeSearchResponse = GeocodeSearchItem[]

interface NominatimRow {
  display_name: string
  lat: string
  lon: string
}

/** GET nominatim.openstreetmap.org/search — endereços na região. */
export async function geocodeSearchService(payload: GeocodeSearchPayload, options?: RequestOptions) {
  const { data } = await useGet<NominatimRow[]>(
    'search',
    {
      q: payload.q,
      format: 'jsonv2',
      limit: 5,
      countrycodes: 'br',
      viewbox: VIEWBOX,
      bounded: 1,
      'accept-language': 'pt-BR',
    },
    { ...options, baseUrl: NOMINATIM_URL },
  )
  return {
    data: data.map<GeocodeSearchItem>((row) => ({
      // "Rua X, Bairro, Cuiabá, Região..., Mato Grosso, Brasil" → os três primeiros trechos.
      label: row.display_name.split(', ').slice(0, 3).join(', '),
      lat: Number(row.lat),
      lng: Number(row.lon),
    })),
  }
}
