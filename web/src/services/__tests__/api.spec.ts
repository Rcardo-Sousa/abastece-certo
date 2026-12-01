import { afterEach, describe, expect, it, vi } from 'vitest'

import { getHealth, request } from '../api'

function mockFetch(impl: () => Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn<() => Promise<Response>>(impl))
}

describe('api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('getHealth retorna ok quando a API responde 200', async () => {
    mockFetch(async () => new Response('{}', { status: 200 }))
    await expect(getHealth()).resolves.toBe('ok')
  })

  it('getHealth retorna error quando uma dependência está fora (503)', async () => {
    mockFetch(async () => new Response('{}', { status: 503 }))
    await expect(getHealth()).resolves.toBe('error')
  })

  it('getHealth retorna offline quando a API não responde', async () => {
    mockFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(getHealth()).resolves.toBe('offline')
  })

  it('request usa a mensagem da API quando ela manda uma', async () => {
    mockFetch(async () => Response.json({ message: 'Posto não encontrado.' }, { status: 404 }))
    await expect(request('/postos')).rejects.toMatchObject({
      status: 404,
      message: 'Posto não encontrado.',
    })
  })

  it('request lança erro com o status HTTP', async () => {
    mockFetch(async () => new Response('{}', { status: 404 }))
    await expect(request('/postos')).rejects.toThrow('Erro 404')
  })
})
