const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api').replace(/\/$/, '')

export type HealthStatus = 'ok' | 'error' | 'offline'

/** Erro HTTP da API, com o status e a mensagem que ela mandou (quando há). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init)
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: unknown } | null
    const message =
      typeof body?.message === 'string' ? body.message : `Erro ${response.status} ao chamar ${path}`
    throw new ApiError(response.status, message)
  }
  return (await response.json()) as T
}

/** Consulta o /health da API: 'ok', 'error' (API no ar, dependência fora) ou 'offline'. */
export async function getHealth(): Promise<HealthStatus> {
  try {
    const response = await fetch(`${API_URL}/health`)
    return response.ok ? 'ok' : 'error'
  } catch {
    return 'offline'
  }
}
