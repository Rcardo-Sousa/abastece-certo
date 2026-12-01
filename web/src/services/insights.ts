import { request } from './api'
import type {
  Comparison,
  Dashboard,
  Fuel,
  HistoryPoint,
  InsightsFilter,
  PriceAverage,
  PriceDrop,
  RankingResult,
  StationsTable,
} from './types'

function query(params: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') q.set(key, String(value))
  }
  return q.toString()
}

const filterQuery = (f: InsightsFilter) =>
  query({ days: f.days, city: f.city, fuel: f.fuel, stationId: f.stationId })

export interface RankingParams {
  lat: number
  lng: number
  radius: number
  fuel: Fuel
  liters: number
  kmPerLiter: number
}

/** Ranking pelo custo real (preço + ida e volta até o posto). Regras na API. */
export function fetchRanking(p: RankingParams, signal?: AbortSignal): Promise<RankingResult> {
  return request<RankingResult>(
    `/ranking?${query({ lat: p.lat.toFixed(5), lng: p.lng.toFixed(5), radius: p.radius, fuel: p.fuel, liters: p.liters, kmPerLiter: p.kmPerLiter })}`,
    { signal },
  )
}

let averagesCache: Promise<PriceAverage[]> | null = null

/** Média da região por combustível. Fica em memória até `refresh`. */
export function fetchAverages(refresh = false): Promise<PriceAverage[]> {
  if (refresh || !averagesCache) {
    averagesCache = request<PriceAverage[]>('/prices/averages').catch((error: unknown) => {
      averagesCache = null
      throw error
    })
  }
  return averagesCache
}

/** Como o posto se compara com os postos com preço num raio; null se ele não tem preço recente. */
export async function fetchComparison(stationId: string, fuel: Fuel, radius = 3000): Promise<Comparison | null> {
  try {
    return await request<Comparison>(
      `/stations/${encodeURIComponent(stationId)}/compare?${query({ fuel, radius })}`,
    )
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 404) return null
    throw error
  }
}

export function fetchHistory(f: InsightsFilter): Promise<HistoryPoint[]> {
  return request<HistoryPoint[]>(`/prices/history?${filterQuery(f)}`)
}

export function fetchDashboard(f: InsightsFilter): Promise<Dashboard> {
  return request<Dashboard>(`/dashboard?${filterQuery(f)}`)
}

export function fetchStationsTable(
  f: InsightsFilter & { fuel: Fuel; page: number; sort: 'price' | 'name' | 'date' },
): Promise<StationsTable> {
  return request<StationsTable>(
    `/dashboard/stations?${query({ days: f.days, city: f.city, fuel: f.fuel, page: f.page, sort: f.sort })}`,
  )
}

/** Quedas de preço recentes; com `ids`, só desses postos (favoritos). */
export function fetchDrops(days: number, ids?: string[]): Promise<PriceDrop[]> {
  if (ids && ids.length === 0) return Promise.resolve([])
  return request<PriceDrop[]>(`/prices/drops?${query({ days, ids: ids?.join(',') })}`)
}
