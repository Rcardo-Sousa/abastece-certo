import { request } from './api'
import type { Fuel, PricePoint, Station, StationPrice, StationRating, StationSummary } from './types'

export const MAX_RADIUS_METERS = 20_000

const json = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

/** Postos no raio, do mais próximo para o mais distante. */
export function fetchNearbyStations(params: { lat: number; lng: number; radius: number }): Promise<Station[]> {
  const query = new URLSearchParams({
    lat: params.lat.toFixed(6),
    lng: params.lng.toFixed(6),
    radius: String(Math.round(Math.min(Math.max(params.radius, 100), MAX_RADIUS_METERS))),
  })
  return request<Station[]>(`/stations?${query}`)
}

/** Postos pelos ids (favoritos). A posição, se houver, traz a distância. */
export function fetchStationsByIds(ids: string[], origin?: { lat: number; lng: number }): Promise<Station[]> {
  if (ids.length === 0) return Promise.resolve([])
  const query = new URLSearchParams({ ids: ids.join(',') })
  if (origin) {
    query.set('lat', origin.lat.toFixed(6))
    query.set('lng', origin.lng.toFixed(6))
  }
  return request<Station[]>(`/stations/batch?${query}`)
}

export function searchStations(text: string, signal?: AbortSignal): Promise<StationSummary[]> {
  return request<StationSummary[]>(`/stations/search?${new URLSearchParams({ q: text })}`, { signal })
}

export function fetchStationHistory(stationId: string, days = 180): Promise<PricePoint[]> {
  return request<PricePoint[]>(`/stations/${encodeURIComponent(stationId)}/history?days=${days}`)
}

/** Envia o preço que o motorista viu na bomba. */
export function reportPrice(stationId: string, fuel: Fuel, value: number): Promise<StationPrice> {
  return request<StationPrice>(`/stations/${encodeURIComponent(stationId)}/prices`, json({ fuel, value }))
}

/** Envia a nota (1 a 5 estrelas) do motorista para o posto. */
export function rateStation(stationId: string, stars: number): Promise<StationRating> {
  return request<StationRating>(`/stations/${encodeURIComponent(stationId)}/ratings`, json({ stars }))
}
