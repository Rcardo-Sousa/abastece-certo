import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';

/** Último preço de um combustível no posto. */
export class StationsItemPrice {
    @Expose()
    @ApiProperty({ enum: FuelEnum, enumName: 'FuelEnum', example: FuelEnum.GASOLINA, description: 'Combustível.' })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.49, description: 'Preço em R$ por litro (no GNV, por m³), com até 3 casas.' })
    @Transform(({ value }) => Number(value))
    value: number;

    @Expose()
    @ApiProperty({
        enum: PriceSourceEnum,
        enumName: 'PriceSourceEnum',
        example: PriceSourceEnum.ANP,
        description: '`anp`: pesquisa semanal da ANP. `driver`: informado por um motorista pelo app.',
    })
    source: PriceSourceEnum;

    @Expose()
    @ApiProperty({
        example: '2026-11-25',
        description: 'Dia da coleta (AAAA-MM-DD). O site esmaece preços com mais de 15 dias.',
    })
    collectedOn: string;

    @Expose()
    @ApiProperty({
        example: '2026-11-25T14:32:10.123+00:00',
        description: 'Instante em que o preço entrou no sistema (ISO 8601). Usado para "informado há 2 h".',
    })
    createdAt: string;
}

/** Resumo das avaliações do posto pelos motoristas. */
export class StationsItemRating {
    @Expose()
    @ApiProperty({
        nullable: true,
        type: Number,
        example: 4.5,
        description: 'Média das estrelas (1 a 5), com uma casa. `null` quando ainda não há avaliações.',
    })
    average: number | null;

    @Expose()
    @ApiProperty({ example: 12, description: 'Quantidade de avaliações.' })
    count: number;
}

/** Um posto no mapa: dados, último preço de cada combustível (até 30 dias) e avaliações. */
export class StationsItem {
    @Expose()
    @ApiProperty({ format: 'uuid', example: '4083ed8b-b780-446e-9348-b60a09c12619', description: 'Id do posto.' })
    id: string;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: String,
        example: 'Posto Papito',
        description: 'Nome fantasia (OpenStreetMap) ou razão social da ANP. Pode faltar: o site mostra a bandeira.',
    })
    name: string | null;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: String,
        example: 'Shell',
        description: 'Bandeira (distribuidora) segundo a ANP.',
    })
    brand: string | null;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: String,
        example: 'Avenida Historiador Rubens de Mendonça, 1783',
        description: 'Endereço.',
    })
    address: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Cuiabá', description: 'Cidade.' })
    city: string | null;

    @Expose()
    @ApiProperty({ example: -15.5829, description: 'Latitude do posto.' })
    lat: number;

    @Expose()
    @ApiProperty({ example: -56.0789, description: 'Longitude do posto.' })
    lng: number;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: Number,
        example: 826,
        description:
            'Distância em metros (em linha reta) até o ponto de referência. `null` se a busca não informou posição.',
    })
    @Transform(({ obj }) =>
        obj.distance === null || obj.distance === undefined ? null : Math.round(Number(obj.distance)),
    )
    distanceMeters: number | null;

    @Expose()
    @ApiProperty({
        type: [StationsItemPrice],
        description:
            'Último preço de cada combustível coletado nos últimos 30 dias. Lista vazia: posto sem preço recente.',
    })
    @Type(() => StationsItemPrice)
    prices: StationsItemPrice[];

    @Expose()
    @ApiProperty({ type: StationsItemRating, description: 'Avaliações dos motoristas.' })
    @Transform(({ obj }) => ({ average: obj.rating_average, count: obj.rating_count }))
    rating: StationsItemRating;
}
