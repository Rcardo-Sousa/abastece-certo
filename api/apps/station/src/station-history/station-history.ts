import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

/** Um preço do posto no período (o gráfico do detalhe do posto). */
export class StationHistoryItem {
    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.49, description: 'Preço em R$ por litro (GNV: por m³).' })
    value: number;

    @Expose()
    @ApiProperty({
        enum: PriceSourceEnum,
        enumName: 'PriceSourceEnum',
        example: PriceSourceEnum.ANP,
        description: '`anp` (pesquisa semanal da ANP) ou `driver` (motorista).',
    })
    source: PriceSourceEnum;

    @Expose()
    @ApiProperty({ example: '2026-11-25', description: 'Dia da coleta (AAAA-MM-DD).' })
    collectedOn: string;
}
