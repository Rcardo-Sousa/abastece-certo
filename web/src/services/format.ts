import type { Fuel, Station, StationPrice, StationRating } from './types'

/** Ordem dos combustíveis em toda a interface. */
export const FUELS: Fuel[] = ['gasolina', 'etanol', 'diesel_s10', 'diesel', 'gasolina_aditivada', 'gnv']

export const FUEL_LABELS: Record<Fuel, string> = {
  gasolina: 'Gasolina',
  etanol: 'Etanol',
  diesel_s10: 'Diesel S10',
  diesel: 'Diesel S500',
  gasolina_aditivada: 'Gasolina aditivada',
  gnv: 'GNV',
}

/** Rótulo curto, para chips e colunas estreitas. */
export const FUEL_SHORT: Record<Fuel, string> = {
  ...FUEL_LABELS,
  gasolina_aditivada: 'Aditivada',
}

/** Preço com mais dias que isso aparece esmaecido (e não entra no ranking). */
export const STALE_AFTER_DAYS = 15
export const MIN_PRICE = 2
export const MAX_PRICE = 15
/** Diferença maior que isso em relação à média pede confirmação no envio. */
const SUSPICIOUS_DIFF = 0.2

/** "2026-11-25" como data local (sem o fuso deslocar o dia). */
export function localDate(isoDate: string): Date {
  const [y = 0, m = 1, d = 1] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Dias de calendário entre a coleta e hoje. */
export function ageInDays(collectedOn: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((today.getTime() - localDate(collectedOn).getTime()) / 86_400_000))
}

/** 6.49 → "R$ 6,49"; 6.499 → "R$ 6,499"; GNV leva "/m³". */
export function formatPrice(value: number, fuel?: Fuel): string {
  const text = value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  })
  return `${text.replace(/ /g, ' ')}${fuel === 'gnv' ? '/m³' : ''}`
}

/** Valor em reais com 2 casas: 66.3 → "R$ 66,30". */
export function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ')
}

/** 850 → "850 m"; 1234 → "1,2 km". */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`
}

/** "25/11" */
export function formatDay(isoDate: string): string {
  return localDate(isoDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

/** "há 15 min", "há 2 h", "há 3 dias" */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000))
  if (minutes < 60) return `há ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `há ${hours} h`
  const days = Math.round(hours / 24)
  return `há ${days} ${days === 1 ? 'dia' : 'dias'}`
}

/** A prova de cada preço: "ANP, coleta de 25/11" ou "motorista, há 2 h". */
export function priceAge(price: Pick<StationPrice, 'source' | 'collectedOn' | 'createdAt'>, now: Date = new Date()): string {
  return price.source === 'anp'
    ? `ANP, coleta de ${formatDay(price.collectedOn)}`
    : `motorista, ${timeAgo(price.createdAt, now)}`
}

export function isStale(price: Pick<StationPrice, 'collectedOn'>, now: Date = new Date()): boolean {
  return ageInDays(price.collectedOn, now) > STALE_AFTER_DAYS
}

/** Preço recente do combustível no posto, ou null. */
export function priceFor(station: Pick<Station, 'prices'>, fuel: Fuel, now: Date = new Date()): StationPrice | null {
  const price = station.prices.find((p) => p.fuel === fuel)
  return price && !isStale(price, now) ? price : null
}

export function hasRecentPrice(station: Pick<Station, 'prices'>, now: Date = new Date()): boolean {
  return station.prices.some((price) => !isStale(price, now))
}

export function sortPrices<T extends { fuel: Fuel }>(prices: T[]): T[] {
  return [...prices].sort((a, b) => FUELS.indexOf(a.fuel) - FUELS.indexOf(b.fuel))
}

/** O OpenStreetMap marca posto sem bandeira como "independent". */
export function brandLabel(brand: string): string {
  return /^(independent|independente)$/i.test(brand) ? 'Bandeira branca' : brand
}

export function stationLabel(station: Pick<Station, 'name' | 'brand'>): string {
  if (station.name) return station.name
  return station.brand ? brandLabel(station.brand) : 'Posto sem nome'
}

/** "R$ 0,16 abaixo da média" / "R$ 0,10 acima da média" / "na média". */
export function compareToAverage(value: number, average: number | undefined): string | null {
  if (average === undefined) return null
  const diff = Math.round((value - average) * 100) / 100
  if (Math.abs(diff) < 0.01) return 'na média'
  return `${formatPrice(Math.abs(diff))} ${diff < 0 ? 'abaixo' : 'acima'} da média`
}

/** Valor mais de 20% longe da média: provável erro de digitação. */
export function isSuspicious(value: number, average: number | undefined): boolean {
  return average !== undefined && Math.abs(value - average) / average > SUSPICIOUS_DIFF
}

/** "6,49", "6.49", "R$ 6,499" → número; null se não for um preço plausível. */
export function parsePriceInput(text: string): number | null {
  const cleaned = text.replace(/r\$|\s/gi, '').replace(',', '.')
  if (!/^\d{1,2}(\.\d{1,3})?$/.test(cleaned)) return null
  const value = Number(cleaned)
  return value >= MIN_PRICE && value <= MAX_PRICE ? value : null
}

/** "4,5 · 12 avaliações" ou "Sem avaliações ainda". */
export function formatRating({ average, count }: StationRating): string {
  if (average === null || count === 0) return 'Sem avaliações ainda'
  const stars = average.toLocaleString('pt-BR', { minimumFractionDigits: 1 })
  return `${stars} · ${count} ${count === 1 ? 'avaliação' : 'avaliações'}`
}

/** Link de rota no Google Maps e no Waze (abrem o app no celular). */
export function routeLinks(lat: number, lng: number) {
  return {
    google: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`,
    waze: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
  }
}

/** Distância em metros entre dois pontos (fórmula de haversine). */
export function distanceBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h))
}
