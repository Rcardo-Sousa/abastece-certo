import type { PriceAveragesItem } from '#apps/price/src/price-averages/price-averages.js';
import { useGet } from '../../@utils/use-get.js';

export function apiPriceAverages() {
    return useGet<PriceAveragesItem[]>('prices/averages');
}
