import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

/** O último preço do posto ficou R$ 0,05 ou mais abaixo do anterior. */
export class PriceDropsItem {
    @Expose()
    @ApiProperty({ format: 'uuid', example: '4083ed8b-b780-446e-9348-b60a09c12619', description: 'Id do posto.' })
    id: string;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: String,
        example: 'Posto Papito',
        description: 'Nome do posto (ou a bandeira, se não houver nome).',
    })
    name: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Cuiabá', description: 'Cidade do posto.' })
    city: string | null;

    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.29, description: 'Último preço (R$/litro).' })
    current: number;

    @Expose()
    @ApiProperty({ example: 6.49, description: 'Preço anterior ao último.' })
    previous: number;

    @Expose()
    @ApiProperty({ example: -0.2, description: 'current − previous (negativo: quanto baixou).' })
    diff: number;

    @Expose()
    @ApiProperty({ example: '2026-11-25', description: 'Dia do último preço.' })
    collectedOn: string;

    @Expose()
    @ApiProperty({ example: '2026-11-18', description: 'Dia do preço anterior.' })
    previousOn: string;

    @Expose()
    @ApiProperty({
        enum: PriceSourceEnum,
        enumName: 'PriceSourceEnum',
        example: PriceSourceEnum.ANP,
        description: '`anp` (pesquisa semanal da ANP) ou `driver` (motorista).',
    })
    source: PriceSourceEnum;
}
