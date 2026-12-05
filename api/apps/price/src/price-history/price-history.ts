import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';

/** Média de uma semana para um combustível (o gráfico "semana a semana"). */
export class PriceHistoryItem {
    @Expose()
    @ApiProperty({ example: '2026-11-23', description: 'Segunda-feira que inicia a semana (AAAA-MM-DD).' })
    week: string;

    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.488, description: 'Média dos preços coletados na semana (R$/litro, 3 casas).' })
    average: number;

    @Expose()
    @ApiProperty({ example: 6.19, description: 'Menor preço da semana.' })
    min: number;

    @Expose()
    @ApiProperty({ example: 6.99, description: 'Maior preço da semana.' })
    max: number;

    @Expose()
    @ApiProperty({ example: 28, description: 'Postos com preço na semana (abaixo de 5, a amostra é pequena).' })
    stations: number;
}
