/** Um ponto do gráfico de preço no tempo. */
export interface ChartPoint {
  /** "AAAA-MM-DD" */
  date: string
  value: number
  low?: number
  high?: number
  /** Quantos postos entraram no ponto (amostra). */
  count?: number
}
