import type { StationsBatchItem } from '#apps/station/src/stations-batch/stations-batch.js';
import type { StationsBatchDto } from '#apps/station/src/stations-batch/stations-batch.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiStationsBatch(payload: StationsBatchDto) {
    return useGet<StationsBatchItem[]>('stations/batch', payload);
}
