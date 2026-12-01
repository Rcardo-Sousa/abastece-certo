import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { RankingResult } from '@/services/types'

const global = { stubs: { RouterLink: RouterLinkStub } }

describe('FavoritesView', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('sem favoritos, ensina como salvar e não chama a API', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)
    const FavoritesView = (await import('../FavoritesView.vue')).default

    const wrapper = mount(FavoritesView, { global })
    await flushPromises()

    expect(wrapper.text()).toContain('Nenhum posto salvo ainda')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('RankingView', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('mostra os postos na ordem da API, com custo real e economia', async () => {
    const today = new Date().toISOString().slice(0, 10)
    const ranking: RankingResult = {
      params: { liters: 10, kmPerLiter: 35 },
      reference: { id: 'b', name: 'Posto Perto', totalCost: 70.4, distanceMeters: 300 },
      items: [
        { id: 'a', rank: 1, name: 'Posto Barato', brand: null, address: null, city: 'Cuiabá', lat: -15.6, lng: -56.1, distanceMeters: 1800, price: 6.39, source: 'anp', collectedOn: today, ageDays: 0, confidence: 'alta', tripLiters: 0.1, tripCost: 0.66, fillCost: 63.9, totalCost: 64.56, savings: 5.84 },
        { id: 'b', rank: 2, name: 'Posto Perto', brand: null, address: null, city: 'Cuiabá', lat: -15.6, lng: -56.1, distanceMeters: 300, price: 7.03, source: 'driver', collectedOn: today, ageDays: 0, confidence: 'alta', tripLiters: 0.02, tripCost: 0.12, fillCost: 70.3, totalCost: 70.42, savings: 0 },
      ],
    }
    vi.stubGlobal('fetch', vi.fn<typeof fetch>(async () => Response.json(ranking)))
    const RankingView = (await import('../RankingView.vue')).default

    const wrapper = mount(RankingView, { global })
    await vi.runAllTimersAsync()
    await flushPromises()

    const items = wrapper.findAll('section[aria-labelledby="ranking-title"] li')
    expect(items).toHaveLength(2)
    expect(items[0]!.text()).toContain('Posto Barato')
    expect(items[0]!.text()).toContain('economiza R$ 5,84')
    expect(items[1]!.text()).toContain('referência')
    expect(wrapper.text()).toContain('Como o ranking é calculado')
  })
})
