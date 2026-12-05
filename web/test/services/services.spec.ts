import { setResponseStatus } from 'h3'
import { describe, expect, it } from 'vitest'
import { BaseResponseError } from '~/services/@base/base-response-error'
import { rankingService } from '~/services/ranking/ranking.service'
import { stationPriceReportService } from '~/services/station/station-price-report.service'
import { stationsBatchService } from '~/services/station/stations-batch.service'
import { stationsService } from '~/services/station/stations.service'
import { mockApi } from '../helpers/mock-api'

/** Os services montam a chamada certa para a API (caminho, query e corpo). */
describe('services', () => {
  it('stationsService limita o raio a 20 km', async () => {
    const calls = mockApi('stations', [])
    await stationsService({ lat: -15.6145, lng: -56.0917, radius: 999_999 })
    expect(calls[0]?.query.radius).toBe('20000')
  })

  it('stationsBatchService não chama a API sem ids e junta os ids com vírgula', async () => {
    const calls = mockApi('stations/batch', [])
    await expect(stationsBatchService({ ids: [] })).resolves.toEqual({ data: [] })
    expect(calls).toHaveLength(0)
    await stationsBatchService({ ids: ['a', 'b'] })
    expect(calls[0]?.query).toEqual({ ids: 'a,b' })
  })

  it('stationPriceReportService faz POST no posto com combustível e valor no corpo', async () => {
    const calls = mockApi('stations/x/prices', {}, 'POST')
    await stationPriceReportService({ stationId: 'x', fuel: FuelEnum.ETANOL, value: 4.59 })
    expect(calls[0]?.body).toEqual({ fuel: 'etanol', value: 4.59 })
  })

  it('rankingService manda combustível e veículo', async () => {
    const calls = mockApi('ranking', { items: [] })
    await rankingService({ lat: -15.6, lng: -56.1, radius: 5000, fuel: FuelEnum.ETANOL, liters: 10, kmPerLiter: 35 })
    expect(calls[0]?.query).toMatchObject({ fuel: 'etanol', kmPerLiter: '35', lat: '-15.60000' })
  })

  it('erro da API vira BaseResponseError com status e mensagem', async () => {
    // Mesmo formato de erro do NestJS: status HTTP + { message }.
    mockApi('stations', (event) => {
      setResponseStatus(event, 429)
      return { statusCode: 429, message: 'Muitos envios' }
    })
    const error = await stationsService({ lat: 0, lng: 0, radius: 1000 }).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(BaseResponseError)
    expect(error).toMatchObject({ status: 429, message: 'Muitos envios' })
    expect(apiErrorMessage(error)).toBe('Muitos envios seguidos. Tente de novo em alguns minutos.')
  })
})
