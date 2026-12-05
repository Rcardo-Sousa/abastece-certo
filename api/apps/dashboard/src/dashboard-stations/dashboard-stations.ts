import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { BasePagination } from '#lib/@base/base-pagination.js';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

/** Último preço de um posto no período, para o combustível escolhido. */
export class DashboardStationsRow {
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
    @ApiProperty({ nullable: true, type: String, example: 'Ipiranga', description: 'Bandeira.' })
    brand: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Cuiabá', description: 'Cidade do posto.' })
    city: string | null;

    @Expose()
    @ApiProperty({ example: 6.39, description: 'Último preço do posto no período (R$/litro).' })
    value: number;

    @Expose()
    @ApiProperty({ example: '2026-11-25', description: 'Dia da coleta desse preço.' })
    collectedOn: string;

    @Expose()
    @ApiProperty({
        enum: PriceSourceEnum,
        enumName: 'PriceSourceEnum',
        example: PriceSourceEnum.ANP,
        description: '`anp` (pesquisa semanal da ANP) ou `driver` (motorista).',
    })
    source: PriceSourceEnum;
}

export class DashboardStations extends BasePagination<DashboardStationsRow> {
    @Expose()
    @ApiProperty({ type: [DashboardStationsRow], description: 'Linhas da página (até 20).' })
    @Type(() => DashboardStationsRow)
    rows: DashboardStationsRow[];
}
