import type { Station, StationPrice } from '~/services/station/station.model'

/** A prova de cada preço: "ANP, coleta de 25/11" ou "motorista, há 2 h". */
export function priceAge(
  price: Pick<StationPrice, 'source' | 'collectedOn' | 'createdAt'>,
  now: Date = new Date(),
): string {
  return price.source === PriceSourceEnum.ANP
    ? `ANP, coleta de ${formatDay(price.collectedOn)}`
    : `motorista, ${timeAgo(price.createdAt, now)}`
}

/** Preço com mais de 15 dias: aparece esmaecido e não entra no ranking. */
export function isStale(price: Pick<StationPrice, 'collectedOn'>, now: Date = new Date()): boolean {
  return ageInDays(price.collectedOn, now) > STALE_AFTER_DAYS
}

/** Preço recente do combustível no posto, ou null. */
export function priceFor(
  station: Pick<Station, 'prices'>,
  fuel: FuelEnum,
  now: Date = new Date(),
): StationPrice | null {
  const price = station.prices.find((p) => p.fuel === fuel)
  return price && !isStale(price, now) ? price : null
}

export function hasRecentPrice(station: Pick<Station, 'prices'>, now: Date = new Date()): boolean {
  return station.prices.some((price) => !isStale(price, now))
}

/** Ordena na ordem padrão dos combustíveis (FUEL_ORDER). */
export function sortByFuel<T extends { fuel: FuelEnum }>(items: T[]): T[] {
  return [...items].sort((a, b) => FUEL_ORDER.indexOf(a.fuel) - FUEL_ORDER.indexOf(b.fuel))
}

/** "R$ 0,16 abaixo da média" / "R$ 0,10 acima da média" / "na média". */
export function compareToAverage(value: number, average: number | undefined): string | null {
  if (average === undefined) return null
  const diff = Math.round((value - average) * 100) / 100
  if (Math.abs(diff) < 0.01) return 'na média'
  return `${formatPrice(Math.abs(diff))} ${diff < 0 ? 'abaixo' : 'acima'} da média`
}

/** Valor mais de 20% longe da média: provável erro de digitação. */
export function isSuspiciousPrice(value: number, average: number | undefined): boolean {
  return average !== undefined && Math.abs(value - average) / average > SUSPICIOUS_PRICE_DIFF
}

/** "economiza R$ 5,84" / "R$ 1,20 a mais" / "referência". */
export function savingsLabel(savings: number): string {
  if (savings > 0.009) return `economiza ${formatMoney(savings)}`
  if (savings < -0.009) return `${formatMoney(-savings)} a mais`
  return 'referência'
}
