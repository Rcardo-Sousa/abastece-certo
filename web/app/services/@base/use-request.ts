import { BaseResponseError } from './base-response-error'
import type { BaseResponse } from './base-response'

export type RequestMethod = 'get' | 'post' | 'patch' | 'delete'

export interface RequestOptions {
  method?: RequestMethod
  /** Outro servidor (ex.: Nominatim). Padrão: a API do projeto (runtimeConfig.public.apiUrl). */
  baseUrl?: string
  headers?: Record<string, string>
  /** Cancela a requisição (ex.: o usuário digitou de novo antes da resposta chegar). */
  signal?: AbortSignal
}

type Payload = object | undefined

/** Tira campos vazios da query string: `{ city: undefined }` não vira `?city=`. */
function cleanQuery(payload: Payload): Record<string, string | number | boolean> | undefined {
  if (!payload) return undefined
  const query: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null || value === '') continue
    query[key] = Array.isArray(value) ? value.join(',') : (value as string | number | boolean)
  }
  return query
}

function toResponseError(error: unknown): BaseResponseError {
  const e = error as { status?: number; statusCode?: number; data?: { message?: unknown }; message?: string }
  const status = e.status ?? e.statusCode ?? 0
  const apiMessage = e.data?.message
  const message =
    typeof apiMessage === 'string'
      ? apiMessage
      : status === 0
        ? 'Sem conexão com o servidor.'
        : `Erro ${status} ao chamar o servidor.`
  return new BaseResponseError(status, message, e.data)
}

/**
 * Base de todas as chamadas HTTP do site.
 * - GET manda o payload na query string; POST/PATCH/DELETE no corpo (JSON).
 * - Devolve `{ data }`; em caso de erro lança `BaseResponseError`.
 */
export async function useRequest<T>(
  path: string,
  payload?: Payload,
  options: RequestOptions = {},
): Promise<BaseResponse<T>> {
  const method = options.method ?? 'get'
  const baseURL = options.baseUrl ?? useRuntimeConfig().public.apiUrl

  try {
    const data = await $fetch<T>(path, {
      baseURL,
      method,
      query: method === 'get' ? cleanQuery(payload) : undefined,
      body: method !== 'get' ? payload : undefined,
      headers: options.headers,
      signal: options.signal,
    })
    return { data }
  } catch (error) {
    throw toResponseError(error)
  }
}
