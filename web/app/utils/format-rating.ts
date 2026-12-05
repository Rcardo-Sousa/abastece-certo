import type { StationRating } from '~/services/station/station.model'

/** "4,5 · 12 avaliações" ou "Sem avaliações ainda". */
export function formatRating({ average, count }: StationRating): string {
  if (average === null || count === 0) return 'Sem avaliações ainda'
  const stars = average.toLocaleString('pt-BR', { minimumFractionDigits: 1 })
  return `${stars} · ${count} ${count === 1 ? 'avaliação' : 'avaliações'}`
}
