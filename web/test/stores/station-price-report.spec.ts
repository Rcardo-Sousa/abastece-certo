import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import useStationPriceReportStore from '~/pages/station/station-price-report/station-price-report.store'
import { mockApi } from '../helpers/mock-api'

const STATION_ID = '4083ed8b-b780-446e-9348-b60a09c12619'

/** Informar preço: valida o valor e pede confirmação quando está longe da média. */
describe('informar preço', () => {
  async function openReport() {
    mockApi('prices/averages', [{ fuel: 'gasolina', average: 6.9, stations: 40 }])
    mockApi('stations/batch', [])
    mockApi('stations', [])
    const posts = mockApi(`stations/${STATION_ID}/prices`, { fuel: 'gasolina', value: 9.49 }, 'POST')
    await useRouter().push({ name: 'station-price-report', params: { stationId: STATION_ID } })
    const store = useStationPriceReportStore()
    await store.init()
    return { store, posts }
  }

  it('não envia valor implausível e explica o formato', async () => {
    const { store, posts } = await openReport()
    store.text = '64,9'
    await nextTick() // como na tela: o texto muda antes do clique em enviar
    await store.goConfirm()
    expect(store.error).toContain('Digite o preço por litro')
    expect(posts).toHaveLength(0)
  })

  it('pede confirmação quando o valor está muito longe da média e envia na segunda vez', async () => {
    const { store, posts } = await openReport()
    store.text = '9,49'
    await nextTick()
    await store.goConfirm()
    expect(store.warning).toContain('bem longe da média')
    expect(posts).toHaveLength(0)

    await store.goConfirm()
    expect(posts[0]?.body).toEqual({ fuel: 'gasolina', value: 9.49 })
  })
})
