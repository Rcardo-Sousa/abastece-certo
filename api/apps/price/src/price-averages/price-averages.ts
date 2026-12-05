import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';

/** Média da região para um combustível (o preço mais recente de cada posto conta uma vez). */
export class PriceAveragesItem {
    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.512, description: 'Média em R$ por litro (GNV: m³), 3 casas.' })
    average: number;

    @Expose()
    @ApiProperty({ example: 41, description: 'Quantos postos entraram na média (cada um com seu preço mais recente).' })
    stations: number;
}
