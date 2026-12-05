import { ApiPropertyOptional } from '@nestjs/swagger';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';
import { IsOneOf } from '#lib/shared/class-validator/is-one-of.js';
import { TransformDefault } from '#lib/shared/custom-class-transformer/transform-default.js';
import { TransformNumber } from '#lib/shared/custom-class-transformer/transform-number.js';

/** GET /api/stations/:stationId/compare?fuel=gasolina&radius=3000 */
export class StationCompareDto {
    @ApiPropertyOptional({
        enum: FuelEnum,
        enumName: 'FuelEnum',
        default: FuelEnum.GASOLINA,
        description: 'Combustível comparado.',
    })
    @TransformDefault(FuelEnum.GASOLINA)
    @IsOneOf(FuelEnum)
    fuel: FuelEnum;

    @ApiPropertyOptional({
        default: 3000,
        minimum: 500,
        maximum: 20000,
        example: 3000,
        description: 'Raio em metros, ao redor do posto, onde ficam os vizinhos comparados.',
    })
    @TransformNumber(3000)
    @IsNumberBetween(500, 20_000)
    radius: number;
}
