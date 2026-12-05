import type { RequestOptions } from '~/services/@base/use-request'
import { BasePayloadPaginated } from '~/services/@base/base-payload-paginated'
import type { BaseResponsePaginated } from '~/services/@base/base-response-paginated'

export class DashboardStationsPayload extends BasePayloadPaginated {
  days!: number
  city?: CityEnum
  fuel!: FuelEnum
  sort!: DashboardSortEnum
}

export class DashboardStationsItem {
  id!: string
  name!: string | null
  brand!: string | null
  city!: string | null
  value!: number
  collectedOn!: string
  source!: PriceSourceEnum
}

export type DashboardStationsResponse = BaseResponsePaginated<DashboardStationsItem>

/** GET /dashboard/stations — último preço de cada posto, 20 por página. */
export async function dashboardStationsService(payload: DashboardStationsPayload, options?: RequestOptions) {
  return useGet<DashboardStationsResponse>('dashboard/stations', payload, options)
}
