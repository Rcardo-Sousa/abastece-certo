import type { RequestOptions } from '~/services/@base/use-request'

/**
 * Busca de endereço pelo Photon (OpenStreetMap), limitada a Cuiabá e Várzea Grande.
 * O Nominatim, usado antes, exigia o nome exato ("três américas" não achava o
 * Shopping Três Américas); o Photon aceita palavra incompleta, sem acento e "3" por "Três".
 * Uso justo e com atribuição: a tela só chama depois de o motorista parar de digitar (debounce).
 */
const PHOTON_URL = 'https://photon.komoot.io'
/** oeste, sul, leste, norte */
const BBOX = '-56.25,-15.75,-55.9,-15.45'
/** Centro de Cuiabá: desempata a favor do que está mais perto. */
const CENTER = { lat: -15.601, lon: -56.097 }
const MAX_RESULTS = 5

export class GeocodeSearchPayload {
  q!: string
}

export class GeocodeSearchItem {
  label!: string
  lat!: number
  lng!: number
}

export type GeocodeSearchResponse = GeocodeSearchItem[]

interface PhotonFeature {
  geometry: { coordinates: [number, number] }
  properties: {
    name?: string
    street?: string
    housenumber?: string
    district?: string
    locality?: string
    city?: string
  }
}

/** "Shopping Três Américas, Jardim das Américas, Cuiabá" ou "Rua Paraná, 120, Vila Maria, Várzea Grande". */
function toLabel({ name, street, housenumber, district, locality, city }: PhotonFeature['properties']): string {
  const place = name ?? [street, housenumber].filter(Boolean).join(', ')
  return [place, district ?? locality, city].filter(Boolean).join(', ')
}

/** Sem nome nem rua, ou com nome que é só número ("3", um prédio), não ajuda o motorista. */
function isUseful({ name, street }: PhotonFeature['properties']): boolean {
  if (name) return !/^\d+$/.test(name.trim())
  return Boolean(street)
}

/** GET photon.komoot.io/api — endereços e lugares na região. */
export async function geocodeSearchService(payload: GeocodeSearchPayload, options?: RequestOptions) {
  const { data } = await useGet<{ features: PhotonFeature[] }>(
    'api',
    { q: payload.q, limit: MAX_RESULTS * 2, bbox: BBOX, ...CENTER },
    { ...options, baseUrl: PHOTON_URL },
  )
  const items = new Map<string, GeocodeSearchItem>()
  for (const { geometry, properties } of data.features) {
    const label = toLabel(properties)
    if (!isUseful(properties)) continue
    // A mesma avenida vem em vários trechos: um por rótulo basta.
    if (items.has(label)) continue
    const [lng, lat] = geometry.coordinates
    items.set(label, { label, lat, lng })
  }
  return { data: [...items.values()].slice(0, MAX_RESULTS) }
}
