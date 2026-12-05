import type { DashboardStations } from '#apps/dashboard/src/dashboard-stations/dashboard-stations.js';
import type { DashboardStationsDto } from '#apps/dashboard/src/dashboard-stations/dashboard-stations.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiDashboardStations(payload: Partial<DashboardStationsDto> = {}) {
    return useGet<DashboardStations>('dashboard/stations', payload);
}
