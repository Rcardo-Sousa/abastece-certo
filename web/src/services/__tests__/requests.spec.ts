import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchAverages, fetchComparison, fetchRanking } from '../insights'
import { fetchNearbyStations, fetchStationsByIds, rateStation, reportPrice } from '../stations'

function stubFetch(response: () => Response) {
  const mock = vi.fn<typeof fetch>(async () => response())
  vi.stubGlobal('fetch', mock)
  return mock
}

const urlOf = (mock: ReturnType<typeof stubFetch>, call = 0) => new URL(String(mock.mock.calls[call]?.[0]))

describe('chamadas à API', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('fetchNearbyStations limita o raio a 20 km', async () => {
    const mock = stubFetch(() => Response.json([]))
    await fetchNearbyStations({ lat: -15.6145, lng: -56.0917, radius: 999_999 })
    expect(urlOf(mock).searchParams.get('radius')).toBe('20000')
  })

  it('fetchStationsByIds não chama a API sem ids e manda a posição quando houver', async () => {
    const mock = stubFetch(() => Response.json([]))
    await expect(fetchStationsByIds([])).resolves.toEqual([])
    expect(mock).not.toHaveBeenCalled()
    await fetchStationsByIds(['a', 'b'], { lat: -15.6, lng: -56.1 })
    expect(urlOf(mock).pathname).toMatch(/\/stations\/batch$/)
    expect(urlOf(mock).searchParams.get('ids')).toBe('a,b')
  })

  it('reportPrice e rateStation fazem POST com JSON', async () => {
    const mock = stubFetch(() => Response.json({}, { status: 201 }))
    await reportPrice('x', 'etanol', 4.59)
    await rateStation('x', 5)
    expect(JSON.parse(String(mock.mock.calls[0]?.[1]?.body))).toEqual({ fuel: 'etanol', value: 4.59 })
    expect(JSON.parse(String(mock.mock.calls[1]?.[1]?.body))).toEqual({ stars: 5 })
    expect(urlOf(mock, 1).pathname).toMatch(/\/stations\/x\/ratings$/)
  })

  it('fetchRanking manda combustível e veículo', async () => {
    const mock = stubFetch(() => Response.json({ params: {}, reference: null, items: [] }))
    await fetchRanking({ lat: -15.6, lng: -56.1, radius: 5000, fuel: 'etanol', liters: 10, kmPerLiter: 35 })
    const url = urlOf(mock)
    expect(url.pathname).toMatch(/\/ranking$/)
    expect(url.searchParams.get('fuel')).toBe('etanol')
    expect(url.searchParams.get('kmPerLiter')).toBe('35')
  })

  it('fetchAverages guarda em memória até pedir de novo', async () => {
    const mock = stubFetch(() => Response.json([{ fuel: 'gasolina', average: 6.9, stations: 40 }]))
    await fetchAverages(true)
    await fetchAverages()
    expect(mock).toHaveBeenCalledTimes(1)
  })

  it('fetchComparison devolve null quando o posto não tem preço (404)', async () => {
    stubFetch(() => Response.json({ message: 'Sem preço' }, { status: 404 }))
    await expect(fetchComparison('x', 'gasolina')).resolves.toBeNull()
  })
})
