import type { StationCompare } from '#apps/station/src/station-compare/station-compare.js';
import type { StationCompareDto } from '#apps/station/src/station-compare/station-compare.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiStationCompare(stationId: string, payload: Partial<StationCompareDto> = {}) {
    return useGet<StationCompare>(`stations/${stationId}/compare`, payload);
}
