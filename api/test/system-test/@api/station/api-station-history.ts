import type { StationHistoryItem } from '#apps/station/src/station-history/station-history.js';
import type { StationHistoryDto } from '#apps/station/src/station-history/station-history.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiStationHistory(stationId: string, payload: Partial<StationHistoryDto> = {}) {
    return useGet<StationHistoryItem[]>(`stations/${stationId}/history`, payload);
}
