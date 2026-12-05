import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';

export class StationCompareCheapest {
    @Expose()
    @ApiProperty({
        format: 'uuid',
        example: '9b1c2d3e-0000-4000-8000-000000000001',
        description: 'Id do posto mais barato.',
    })
    id: string;

    @Expose()
    @ApiProperty({
        nullable: true,
        type: String,
        example: 'Posto Papito',
        description: 'Nome (ou bandeira) do posto mais barato.',
    })
    name: string | null;

    @Expose()
    @ApiProperty({ example: 6.29, description: 'Preço do mais barato (R$/litro).' })
    value: number;

    @Expose()
    @ApiProperty({ example: 1240, description: 'Distância em metros entre este posto e o mais barato.' })
    distanceMeters: number;
}

/** Como o preço do posto se compara com os postos com preço no raio. */
export class StationCompare {
    @Expose()
    @ApiProperty({
        enum: FuelEnum,
        enumName: 'FuelEnum',
        example: FuelEnum.GASOLINA,
        description: 'Combustível comparado.',
    })
    fuel: FuelEnum;

    @Expose()
    @ApiProperty({ example: 6.49, description: 'Preço deste posto (R$/litro).' })
    value: number;

    @Expose()
    @ApiProperty({
        example: 3,
        description:
            'Posição deste posto entre os que têm preço no raio (1 = o mais barato; empates dividem a posição).',
    })
    rank: number;

    @Expose()
    @ApiProperty({
        example: 12,
        description: 'Quantos postos do raio têm preço recente deste combustível (incluindo este).',
    })
    total: number;

    @Expose()
    @ApiProperty({ example: 3000, description: 'Raio usado, em metros.' })
    radius: number;

    @Expose()
    @ApiProperty({ example: 6.512, description: 'Média dos preços do raio (R$/litro, 3 casas).' })
    average: number;

    @Expose()
    @ApiProperty({ type: StationCompareCheapest, description: 'O posto mais barato do raio (pode ser este mesmo).' })
    @Type(() => StationCompareCheapest)
    cheapest: StationCompareCheapest;
}
