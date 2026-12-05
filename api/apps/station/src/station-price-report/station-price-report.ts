import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

/** O preço gravado (ou atualizado, se o motorista já tinha enviado hoje). */
export class StationPriceReport {
    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.ETANOL, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 4.39, description: 'Preço gravado (R$/litro, até 3 casas).' })
    @Transform(({ value }) => Number(value))
    value: number;

    @Expose()
    @ApiProperty({
        enum: PriceSourceEnum,
        enumName: 'PriceSourceEnum',
        example: PriceSourceEnum.DRIVER,
        description: 'Sempre `driver` (informado por motorista).',
    })
    source: PriceSourceEnum;

    @Expose()
    @ApiProperty({ example: '2026-12-05', description: 'Dia do envio no fuso de Cuiabá (AAAA-MM-DD).' })
    collectedOn: string;

    @Expose()
    @ApiProperty({
        example: '2026-12-05T13:45:00.000Z',
        description: 'Instante do envio (ISO 8601). Muda a cada novo envio no mesmo dia.',
    })
    @Transform(({ value }) => (value instanceof Date ? value.toISOString() : value))
    createdAt: string;
}
