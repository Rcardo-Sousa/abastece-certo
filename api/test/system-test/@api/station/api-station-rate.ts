import type { StationRate } from '#apps/station/src/station-rate/station-rate.js';
import type { StationRateDto } from '#apps/station/src/station-rate/station-rate.dto.js';
import { usePost } from '../../@utils/use-post.js';

export function apiStationRate(stationId: string, payload: StationRateDto) {
    return usePost<StationRate>(`stations/${stationId}/ratings`, payload);
}
