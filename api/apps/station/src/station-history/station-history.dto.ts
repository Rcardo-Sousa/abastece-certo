import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';
import { TransformNumber } from '#lib/shared/custom-class-transformer/transform-number.js';

/** GET /api/stations/:stationId/history?days=180 */
export class StationHistoryDto {
    @ApiPropertyOptional({
        default: 180,
        minimum: 7,
        maximum: 365,
        example: 90,
        description: 'Quantos dias para trás, a partir de hoje.',
    })
    @TransformNumber(180)
    @IsNumberBetween(7, 365)
    days: number;
}
