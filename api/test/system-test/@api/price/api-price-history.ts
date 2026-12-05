import type { PriceHistoryItem } from '#apps/price/src/price-history/price-history.js';
import type { PriceHistoryDto } from '#apps/price/src/price-history/price-history.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiPriceHistory(payload: Partial<PriceHistoryDto> = {}) {
    return useGet<PriceHistoryItem[]>('prices/history', payload);
}
