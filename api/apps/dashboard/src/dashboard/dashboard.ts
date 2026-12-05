import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { CityEnum } from '#lib/model/enums/city.enum.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

export class DashboardFilter {
    @Expose()
    @ApiProperty({ example: 90, description: 'Período usado, em dias.' })
    days: number;

    @Expose()
    @ApiPropertyOptional({ enum: CityEnum, enumName: 'CityEnum', description: 'Cidade filtrada (ausente: as duas).' })
    city?: CityEnum;

    @Expose()
    @ApiPropertyOptional({
        enum: FuelEnum,
        enumName: 'FuelEnum',
        description: 'Combustível filtrado (ausente: todos).',
    })
    fuel?: FuelEnum;

    @Expose()
    @ApiPropertyOptional({ format: 'uuid', description: 'Posto filtrado, se informado.' })
    stationId?: string;
}

export class DashboardTotals {
    @Expose()
    @ApiProperty({ example: 237, description: 'Postos no mapa (na cidade filtrada).' })
    stations: number;

    @Expose()
    @ApiProperty({ example: 75, description: 'Postos com ao menos um preço no período.' })
    withPrice: number;

    @Expose()
    @ApiProperty({ example: 31, description: 'Postos com preço coletado nos últimos 7 dias.' })
    fresh: number;
}

export class DashboardStationRef {
    @Expose()
    @ApiProperty({ format: 'uuid', example: '4083ed8b-b780-446e-9348-b60a09c12619', description: 'Id do posto.' })
    id: string;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Posto Papito', description: 'Nome (ou bandeira).' })
    name: string | null;

    @Expose()
    @ApiProperty({ example: 6.19, description: 'Preço desse posto (R$/litro).' })
    value: number;
}

export class DashboardFuel {
    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.512, description: 'Média do último preço de cada posto no período (3 casas).' })
    average: number;

    @Expose()
    @ApiProperty({ example: 6.19, description: 'Menor preço.' })
    min: number;

    @Expose()
    @ApiProperty({ example: 7.19, description: 'Maior preço.' })
    max: number;

    @Expose()
    @ApiProperty({ example: 75, description: 'Postos com preço desse combustível no período.' })
    stations: number;

    @Expose()
    @ApiProperty({ type: DashboardStationRef, description: 'O posto mais barato.' })
    @Type(() => DashboardStationRef)
    cheapest: DashboardStationRef;

    @Expose()
    @ApiProperty({ type: DashboardStationRef, description: 'O posto mais caro.' })
    @Type(() => DashboardStationRef)
    priciest: DashboardStationRef;
}

export class DashboardCity {
    @Expose()
    @ApiProperty({ example: 'Cuiabá', description: 'Cidade ("Sem cidade" para postos sem cidade no cadastro).' })
    city: string;

    @Expose()
    @ApiProperty({ example: 160, description: 'Postos da cidade.' })
    stations: number;

    @Expose()
    @ApiProperty({ example: 52, description: 'Postos da cidade com preço do combustível no período.' })
    withPrice: number;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: Number,
        example: 6.498,
        description: 'Média do combustível escolhido (gasolina, sem filtro) na cidade. `null` sem preços.',
    })
    average: number | null;
}

export class DashboardHistoryItem {
    @Expose()
    @ApiProperty({ example: '2026-11-23', description: 'Segunda-feira que inicia a semana.' })
    week: string;

    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.488, description: 'Média da semana.' })
    average: number;

    @Expose()
    @ApiProperty({ example: 6.19, description: 'Menor preço da semana.' })
    min: number;

    @Expose()
    @ApiProperty({ example: 6.99, description: 'Maior preço da semana.' })
    max: number;

    @Expose()
    @ApiProperty({ example: 28, description: 'Postos com preço na semana.' })
    stations: number;
}

export class DashboardFreshness {
    @Expose()
    @ApiProperty({
        nullable: true,
        type: String,
        example: '2026-11-25',
        description: 'Dia da coleta mais recente da ANP no período.',
    })
    lastAnpCollection: string | null;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: String,
        example: '2026-12-05T13:45:00.000Z',
        description: 'Último preço informado por motorista (ISO 8601).',
    })
    @Transform(({ value }) => (value instanceof Date ? value.toISOString() : (value ?? null)))
    lastDriverReport: string | null;

    @Expose()
    @ApiProperty({ example: 506, description: 'Preços da ANP no período.' })
    anpPrices: number;

    @Expose()
    @ApiProperty({ example: 12, description: 'Preços de motoristas no período.' })
    driverPrices: number;
}

export class DashboardDrop {
    @Expose()
    @ApiProperty({ format: 'uuid', example: '4083ed8b-b780-446e-9348-b60a09c12619', description: 'Id do posto.' })
    id: string;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Posto Papito', description: 'Nome (ou bandeira).' })
    name: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Cuiabá', description: 'Cidade.' })
    city: string | null;

    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.29, description: 'Último preço.' })
    current: number;

    @Expose()
    @ApiProperty({ example: 6.49, description: 'Preço anterior.' })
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
        description: 'Fonte do último preço.',
    })
    source: PriceSourceEnum;
}

/** Tudo o que o painel mostra, de uma vez. */
export class Dashboard {
    @Expose()
    @ApiProperty({ type: DashboardFilter, description: 'Os filtros aplicados (com os padrões preenchidos).' })
    @Type(() => DashboardFilter)
    filter: DashboardFilter;

    @Expose()
    @ApiProperty({ type: DashboardTotals, description: 'Números do topo do painel.' })
    @Type(() => DashboardTotals)
    totals: DashboardTotals;

    @Expose()
    @ApiProperty({
        type: [DashboardFuel],
        description: 'Comparação entre combustíveis (sempre todos, mesmo com `fuel` filtrado).',
    })
    @Type(() => DashboardFuel)
    fuels: DashboardFuel[];

    @Expose()
    @ApiProperty({
        type: [DashboardCity],
        description: 'Distribuição por cidade (sempre todas, mesmo com `city` filtrada).',
    })
    @Type(() => DashboardCity)
    byCity: DashboardCity[];

    @Expose()
    @ApiProperty({ type: [DashboardHistoryItem], description: 'Evolução semana a semana.' })
    @Type(() => DashboardHistoryItem)
    history: DashboardHistoryItem[];

    @Expose()
    @ApiProperty({ type: DashboardFreshness, description: 'De quando são os dados.' })
    @Type(() => DashboardFreshness)
    freshness: DashboardFreshness;

    @Expose()
    @ApiProperty({ type: [DashboardDrop], description: 'Maiores quedas de preço do período (até 10).' })
    @Type(() => DashboardDrop)
    drops: DashboardDrop[];
}
