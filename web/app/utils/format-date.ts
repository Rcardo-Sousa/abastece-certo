/** "2026-11-25" como data local (sem o fuso deslocar o dia). */
export function localDate(isoDate: string): Date {
  const [y = 0, m = 1, d = 1] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Dias de calendário entre a data e hoje. */
export function ageInDays(isoDate: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((today.getTime() - localDate(isoDate).getTime()) / 86_400_000))
}

/** "2026-11-25" → "25/11" */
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
