/**
 * Busca de endereço pelo Nominatim (OpenStreetMap), limitada a Cuiabá e Várzea Grande.
 * Política de uso do Nominatim: no máximo 1 busca por segundo e com atribuição;
 * a tela só chama depois de o motorista parar de digitar (debounce).
 */
const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
/** oeste, norte, leste, sul */
const VIEWBOX = '-56.25,-15.45,-55.9,-15.75'

export interface AddressResult {
  label: string
  lat: number
  lng: number
}

export async function searchAddresses(text: string, signal?: AbortSignal): Promise<AddressResult[]> {
  const params = new URLSearchParams({
    q: text,
    format: 'jsonv2',
    limit: '5',
    countrycodes: 'br',
    viewbox: VIEWBOX,
    bounded: '1',
    'accept-language': 'pt-BR',
  })
  const response = await fetch(`${NOMINATIM}?${params}`, { signal })
  if (!response.ok) return []
  const rows = (await response.json()) as Array<{ display_name: string; lat: string; lon: string }>
  return rows.map((row) => ({
    // "Rua X, Bairro, Cuiabá, Região..., Mato Grosso, Brasil" → os três primeiros trechos.
    label: row.display_name.split(', ').slice(0, 3).join(', '),
    lat: Number(row.lat),
    lng: Number(row.lon),
  }))
}
