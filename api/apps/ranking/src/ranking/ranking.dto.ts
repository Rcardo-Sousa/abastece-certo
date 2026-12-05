import { ApiPropertyOptional } from '@nestjs/swagger';
import { StationLocationDto } from '#lib/@base/dto/station-location.dto.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';
import { IsOneOf } from '#lib/shared/class-validator/is-one-of.js';
import { TransformDefault } from '#lib/shared/custom-class-transformer/transform-default.js';
import { TransformNumber } from '#lib/shared/custom-class-transformer/transform-number.js';

/** GET /api/ranking?lat&lng&radius&fuel&liters&kmPerLiter — padrão: moto, 10 litros, 35 km/l. */
export class RankingDto extends StationLocationDto {
    @ApiPropertyOptional({
        enum: FuelEnum,
        enumName: 'FuelEnum',
        default: FuelEnum.GASOLINA,
        description: 'Combustível que o motorista vai abastecer.',
    })
    @TransformDefault(FuelEnum.GASOLINA)
    @IsOneOf(FuelEnum)
    fuel: FuelEnum;

    @ApiPropertyOptional({
        default: 10,
        minimum: 1,
        maximum: 100,
        example: 40,
        description: 'Quanto vai abastecer, em litros (GNV: m³). Padrão de moto: 10.',
    })
    @TransformNumber(10)
    @IsNumberBetween(1, 100)
    liters: number;

    @ApiPropertyOptional({
        default: 35,
        minimum: 3,
        maximum: 80,
        example: 12,
        description: 'Consumo do veículo em km por litro. Padrão de moto: 35.',
    })
    @TransformNumber(35)
    @IsNumberBetween(3, 80)
    kmPerLiter: number;
}
