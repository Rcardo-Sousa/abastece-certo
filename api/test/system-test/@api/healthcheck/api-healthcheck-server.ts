import { useGet } from '../../@utils/use-get.js';

export interface HealthcheckServer {
    status: 'ok' | 'error';
    info: Record<string, { status: 'up' | 'down' }>;
}

export function apiHealthcheckServer() {
    return useGet<HealthcheckServer>('health');
}
