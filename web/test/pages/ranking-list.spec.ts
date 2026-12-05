import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import RankingList from '~/pages/ranking/ranking-list/ranking-list.vue'
import type { RankingResponse } from '~/services/ranking/ranking.service'
import { mockApi } from '../helpers/mock-api'

const today = new Date().toISOString().slice(0, 10)
const base = { brand: null, address: null, city: 'Cuiabá', lat: -15.6, lng: -56.1, source: PriceSourceEnum.ANP, collectedOn: today, ageDays: 0, confidence: RankingConfidenceEnum.ALTA, tripLiters: 0.1 }

const ranking: RankingResponse = {
  params: { liters: 10, kmPerLiter: 35 },
  reference: { id: 'b', name: 'Posto Perto', totalCost: 70.42, distanceMeters: 300 },
  items: [
    { ...base, id: 'a', rank: 1, name: 'Posto Barato', distanceMeters: 1800, price: 6.39, tripCost: 0.66, fillCost: 63.9, totalCost: 64.56, savings: 5.84 },
    { ...base, id: 'b', rank: 2, name: 'Posto Perto', distanceMeters: 300, price: 7.03, tripCost: 0.12, fillCost: 70.3, totalCost: 70.42, savings: 0 },
  ],
}

/** A tela de ranking mostra os postos na ordem da API, com custo real e economia. */
describe('tela de ranking', () => {
  it('lista na ordem da API, com economia e a metodologia', async () => {
    mockApi('ranking', ranking)
    const wrapper = await mountSuspended(RankingList)
    await vi.waitFor(() => expect(wrapper.findAll('section[aria-labelledby="ranking-title"] li')).toHaveLength(2))

    const items = wrapper.findAll('section[aria-labelledby="ranking-title"] li')
    expect(items[0]!.text()).toContain('Posto Barato')
    expect(items[0]!.text()).toContain('economiza R$ 5,84')
    expect(items[1]!.text()).toContain('referência')
    expect(wrapper.text()).toContain('Como o ranking é calculado')
  })
})
