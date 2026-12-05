import { registerEndpoint } from '@nuxt/test-utils/runtime'
import { getQuery, readBody, type H3Event } from 'h3'

export interface ApiCall {
  query: Record<string, unknown>
  body: unknown
}

/**
 * Responde uma rota da API nos testes (a API dos testes é `/api`, veja vitest.config.ts):
 * nenhum teste chama o servidor de verdade. Devolve a lista de chamadas recebidas.
 */
export function mockApi(path: string, response: unknown | ((event: H3Event) => unknown), method: 'GET' | 'POST' = 'GET') {
  const calls: ApiCall[] = []
  registerEndpoint(`/api/${path}`, {
    method,
    handler: async (event: H3Event) => {
      calls.push({ query: getQuery(event), body: method === 'POST' ? await readBody(event) : undefined })
      return typeof response === 'function' ? (response as (event: H3Event) => unknown)(event) : response
    },
  })
  return calls
}
