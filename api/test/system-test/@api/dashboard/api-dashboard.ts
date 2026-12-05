import type { Dashboard } from '#apps/dashboard/src/dashboard/dashboard.js';
import type { DashboardDto } from '#apps/dashboard/src/dashboard/dashboard.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiDashboard(payload: Partial<DashboardDto> = {}) {
    return useGet<Dashboard>('dashboard', payload);
}
