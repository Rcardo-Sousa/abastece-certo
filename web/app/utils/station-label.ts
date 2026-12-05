import type { StationSummary } from '~/services/station/station.model'

/** O OpenStreetMap marca posto sem bandeira como "independent". */
export function brandLabel(brand: string): string {
  return /^(independent|independente)$/i.test(brand) ? 'Bandeira branca' : brand
}

/** Nome para mostrar: o nome, senão a bandeira, senão "Posto sem nome". */
export function stationLabel(station: Pick<StationSummary, 'name' | 'brand'>): string {
  if (station.name) return station.name
  return station.brand ? brandLabel(station.brand) : 'Posto sem nome'
}
