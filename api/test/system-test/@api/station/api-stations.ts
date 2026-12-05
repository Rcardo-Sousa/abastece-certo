import type { StationsItem } from '#apps/station/src/stations/stations.js';
import type { StationsDto } from '#apps/station/src/stations/stations.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiStations(payload: Partial<StationsDto>) {
    return useGet<StationsItem[]>('stations', payload);
}
