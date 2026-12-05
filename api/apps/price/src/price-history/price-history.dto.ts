import { PriceFilterDto } from '#lib/@base/dto/price-filter.dto.js';

/** GET /api/prices/history?days&city&fuel&stationId */
export class PriceHistoryDto extends PriceFilterDto {}
