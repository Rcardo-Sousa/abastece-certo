import type { StationsSearchItem } from '#apps/station/src/stations-search/stations-search.js';
import type { StationsSearchDto } from '#apps/station/src/stations-search/stations-search.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiStationsSearch(payload: StationsSearchDto) {
    return useGet<StationsSearchItem[]>('stations/search', payload);
}
