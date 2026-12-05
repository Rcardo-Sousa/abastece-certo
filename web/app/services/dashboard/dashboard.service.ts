import type { RequestOptions } from '~/services/@base/use-request'
import type { PriceDropsItem } from '~/services/price/price-drops.service'
import type { PriceHistoryItem } from '~/services/price/price-history.service'

export class DashboardPayload {
  days!: number
  city?: CityEnum
  fuel?: FuelEnum
}

export class DashboardStationRef {
  id!: string
  name!: string | null
  value!: number
}

export class DashboardFuelStats {
  fuel!: FuelEnum
  average!: number
  min!: number
  max!: number
  stations!: number
  cheapest!: DashboardStationRef
  priciest!: DashboardStationRef
}

export class DashboardResponse {
  filter!: DashboardPayload
  totals!: { stations: number; withPrice: number; fresh: number }
  fuels!: DashboardFuelStats[]
  byCity!: Array<{ city: string; stations: number; withPrice: number; average: number | null }>
  history!: PriceHistoryItem[]
  freshness!: {
    lastAnpCollection: string | null
    lastDriverReport: string | null
    anpPrices: number
    driverPrices: number
  }
  drops!: PriceDropsItem[]
}

/** GET /dashboard — tudo do painel numa chamada só. */
export async function dashboardService(payload: DashboardPayload, options?: RequestOptions) {
  return useGet<DashboardResponse>('dashboard', payload, options)
}
