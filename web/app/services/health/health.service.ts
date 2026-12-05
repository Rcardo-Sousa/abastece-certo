import type { RequestOptions } from '~/services/@base/use-request'

export class HealthResponse {
  status!: 'ok' | 'error'
  info?: Record<string, { status: string }>
}

/** GET /health — a API responde 200 com banco e Redis no ar, 503 quando algum caiu. */
export async function healthService(options?: RequestOptions) {
  return useGet<HealthResponse>('health', undefined, options)
}
