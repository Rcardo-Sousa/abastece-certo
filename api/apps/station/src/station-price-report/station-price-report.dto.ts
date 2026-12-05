import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsNumber, Max, Min } from 'class-validator';
import { MAX_PRICE, MIN_PRICE } from '#lib/model/constants/price.constants.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';

const VALUE_MESSAGE = `"value" deve ser um número entre ${MIN_PRICE} e ${MAX_PRICE}.`;

/** POST /api/stations/:stationId/prices  { "fuel": "gasolina", "value": 6.49 } */
export class StationPriceReportDto {
    @ApiProperty({
        enum: FuelEnum,
        enumName: 'FuelEnum',
        example: FuelEnum.ETANOL,
        description: 'Combustível do preço informado.',
    })
    @IsIn(Object.values(FuelEnum), { message: `"fuel" deve ser um de: ${Object.values(FuelEnum).join(', ')}.` })
    fuel: FuelEnum;

    @ApiProperty({
        example: 4.39,
        minimum: MIN_PRICE,
        maximum: MAX_PRICE,
        description: 'Preço visto na bomba, em R$ por litro (GNV: por m³). Até 3 casas; mais que isso é arredondado.',
    })
    // A coluna guarda 3 casas (bombas mostram R$ 6,499).
    @Transform(({ value }) => (typeof value === 'number' ? Math.round(value * 1000) / 1000 : value))
    @IsNumber({ allowNaN: false, allowInfinity: false }, { message: VALUE_MESSAGE })
    @Min(MIN_PRICE, { message: VALUE_MESSAGE })
    @Max(MAX_PRICE, { message: VALUE_MESSAGE })
    value: number;
}
