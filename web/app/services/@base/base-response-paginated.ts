/** Resposta paginada da API (ex.: GET /dashboard/stations). */
export class BaseResponsePaginated<T> {
  page!: number
  pageSize!: number
  total!: number
  rows!: T[]
}
