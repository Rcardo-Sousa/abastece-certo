import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';
import { RankingConfidenceEnum } from '#lib/model/enums/ranking-confidence.enum.js';

export class RankingParamsResponse {
    @Expose()
    @ApiProperty({ example: 10, description: 'Litros usados no cálculo.' })
    liters: number;

    @Expose()
    @ApiProperty({ example: 35, description: 'Consumo (km/l) usado no cálculo.' })
    kmPerLiter: number;
}

export class RankingReferenceResponse {
    @Expose()
    @ApiProperty({
        format: 'uuid',
        example: '4083ed8b-b780-446e-9348-b60a09c12619',
        description: 'Id do posto com preço mais próximo do motorista.',
    })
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
    @ApiProperty({ example: 66.21, description: 'Custo real nesse posto (R$): a base da economia.' })
    totalCost: number;

    @Expose()
    @ApiProperty({ example: 420, description: 'Distância até ele, em metros.' })
    distanceMeters: number;
}

/** Um posto no ranking, com o custo real calculado. */
export class RankingItem {
    @Expose()
    @ApiProperty({ example: 1, description: 'Posição no ranking (1 = menor custo real).' })
    rank: number;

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
    @ApiProperty({ nullable: true, type: String, example: 'Bandeira branca', description: 'Bandeira.' })
    brand: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Rua Joaquim Murtinho, 810', description: 'Endereço.' })
    address: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Cuiabá', description: 'Cidade do posto.' })
    city: string | null;

    @Expose()
    @ApiProperty({ example: -15.6012, description: 'Latitude do posto.' })
    lat: number;

    @Expose()
    @ApiProperty({ example: -56.0974, description: 'Longitude do posto.' })
    lng: number;

    @Expose()
    @ApiProperty({ example: 826, description: 'Distância em linha reta até o motorista, em metros.' })
    distanceMeters: number;

    @Expose()
    @ApiProperty({ example: 6.59, description: 'Preço na bomba (R$/litro).' })
    price: number;

    @Expose()
    @ApiProperty({
        enum: PriceSourceEnum,
        enumName: 'PriceSourceEnum',
        example: PriceSourceEnum.ANP,
        description: '`anp` (pesquisa semanal da ANP) ou `driver` (motorista).',
    })
    source: PriceSourceEnum;

    @Expose()
    @ApiProperty({ example: '2026-11-25', description: 'Dia da coleta do preço.' })
    collectedOn: string;

    @Expose()
    @ApiProperty({ example: 3, description: 'Dias desde a coleta.' })
    ageDays: number;

    @Expose()
    @ApiProperty({
        enum: RankingConfidenceEnum,
        enumName: 'RankingConfidenceEnum',
        example: RankingConfidenceEnum.ALTA,
        description: '`alta`: preço de até 7 dias. `media`: de 8 a 15 dias.',
    })
    confidence: RankingConfidenceEnum;

    @Expose()
    @ApiProperty({ example: 0.05, description: 'Litros gastos para ir e voltar (2 × distância ÷ km/l).' })
    tripLiters: number;

    @Expose()
    @ApiProperty({ example: 0.31, description: 'Custo do trajeto de ida e volta (R$).' })
    tripCost: number;

    @Expose()
    @ApiProperty({ example: 65.9, description: 'Custo do abastecimento: litros × preço (R$).' })
    fillCost: number;

    @Expose()
    @ApiProperty({ example: 66.21, description: 'Custo real: abastecimento + trajeto (R$). É o critério do ranking.' })
    totalCost: number;

    @Expose()
    @ApiProperty({
        example: 11.02,
        description: 'Quanto economiza em relação ao posto com preço mais próximo (R$). Negativo: gasta mais.',
    })
    savings: number;
}

export class Ranking {
    @Expose()
    @ApiProperty({ type: RankingParamsResponse, description: 'Litros e consumo usados no cálculo.' })
    @Type(() => RankingParamsResponse)
    params: RankingParamsResponse;

    @Expose()
    @ApiProperty({
        type: RankingReferenceResponse,
        nullable: true,
        description: 'O posto com preço mais próximo do motorista: a base de `savings`. `null` sem postos com preço.',
    })
    @Type(() => RankingReferenceResponse)
    reference: RankingReferenceResponse | null;

    @Expose()
    @ApiProperty({
        type: [RankingItem],
        description: 'Postos do menor para o maior custo real. Vazio: nenhum posto com preço recente no raio.',
    })
    @Type(() => RankingItem)
    items: RankingItem[];
}
