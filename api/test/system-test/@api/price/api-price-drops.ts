import type { PriceDropsItem } from '#apps/price/src/price-drops/price-drops.js';
import type { PriceDropsDto } from '#apps/price/src/price-drops/price-drops.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiPriceDrops(payload: Partial<PriceDropsDto> = {}) {
    return useGet<PriceDropsItem[]>('prices/drops', payload);
}
