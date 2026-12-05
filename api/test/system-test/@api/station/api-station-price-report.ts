import type { StationPriceReport } from '#apps/station/src/station-price-report/station-price-report.js';
import type { StationPriceReportDto } from '#apps/station/src/station-price-report/station-price-report.dto.js';
import { usePost } from '../../@utils/use-post.js';

export function apiStationPriceReport(stationId: string, payload: StationPriceReportDto) {
    return usePost<StationPriceReport>(`stations/${stationId}/prices`, payload);
}
