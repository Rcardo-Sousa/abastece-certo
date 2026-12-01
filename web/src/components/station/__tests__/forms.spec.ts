import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Station, StationPrice } from '@/services/types'

import RateStationForm from '../RateStationForm.vue'
import ReportPriceForm from '../ReportPriceForm.vue'

const station: Station = {
  id: 'abc-123',
  name: 'Posto Stock',
  brand: 'Ipiranga',
  address: null,
  city: 'Cuiabá',
  lat: -15.6,
  lng: -56.1,
  distanceMeters: 500,
  prices: [],
  rating: { average: null, count: 0 },
}

const saved: StationPrice = {
  fuel: 'gasolina',
  value: 6.49,
  source: 'driver',
  collectedOn: '2026-11-30',
  createdAt: '2026-11-30T12:00:00Z',
}

const bodyOf = (mock: ReturnType<typeof vi.fn<typeof fetch>>) =>
  JSON.parse(String(mock.mock.calls[0]?.[1]?.body)) as unknown

describe('ReportPriceForm', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('envia o combustível escolhido e o valor digitado com vírgula', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ ...saved, fuel: 'etanol' }, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(ReportPriceForm, { props: { station } })

    await wrapper.find('input[value="etanol"]').setValue(true)
    await wrapper.find('#report-value').setValue('4,59')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(bodyOf(fetchMock)).toEqual({ fuel: 'etanol', value: 4.59 })
    expect(wrapper.emitted('submitted')).toHaveLength(1)
  })

  it('não envia valor implausível e explica o formato', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(ReportPriceForm, { props: { station } })

    await wrapper.find('#report-value').setValue('64,9')
    await wrapper.find('form').trigger('submit')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toContain('Ex.: 6,49')
  })

  it('pede confirmação quando o valor está muito longe da média', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json(saved, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(ReportPriceForm, {
      props: { station, averages: [{ fuel: 'gasolina', average: 6.9, stations: 40 }] },
    })

    await wrapper.find('#report-value').setValue('9,49')
    await wrapper.find('form').trigger('submit')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toContain('longe da média')

    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('"Continua esse valor" reenvia o preço atual do posto', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json(saved, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    const today = new Date()
    const recent = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    const wrapper = mount(ReportPriceForm, {
      props: { station: { ...station, prices: [{ ...saved, source: 'anp', value: 6.83, collectedOn: recent }] } },
    })

    await wrapper.findAll('button').find((b) => b.text() === 'Continua esse valor')!.trigger('click')
    await flushPromises()

    expect(bodyOf(fetchMock)).toEqual({ fuel: 'gasolina', value: 6.83 })
  })

  it('mostra aviso amigável quando passa do limite de envios', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>(async () => Response.json({ message: 'Too Many' }, { status: 429 })))
    const wrapper = mount(ReportPriceForm, { props: { station } })

    await wrapper.find('#report-value').setValue('6,49')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Muitos envios seguidos')
  })
})

describe('RateStationForm', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('envia a nota ao tocar na estrela e devolve o novo resumo', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ average: 4, count: 1 }, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(RateStationForm, { props: { station } })

    await wrapper.find('[aria-label^="4 estrelas"]').trigger('click')
    await flushPromises()

    expect(bodyOf(fetchMock)).toEqual({ stars: 4 })
    expect(wrapper.emitted('rated')?.[0]).toEqual([{ average: 4, count: 1 }])
  })
})
