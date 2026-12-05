import type { RequestOptions } from '~/services/@base/use-request'

export class PriceAveragesItem {
  fuel!: FuelEnum
  average!: number
  stations!: number
}

export type PriceAveragesResponse = PriceAveragesItem[]

/** GET /prices/averages — média da região por combustível (preços de até 15 dias). */
export async function priceAveragesService(options?: RequestOptions) {
  return useGet<PriceAveragesResponse>('prices/averages', undefined, options)
}
