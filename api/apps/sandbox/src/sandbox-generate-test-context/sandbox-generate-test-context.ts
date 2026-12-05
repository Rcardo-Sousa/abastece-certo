import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/** Posto de teste criado para os system tests. */
export class SandboxGenerateTestContext {
    @Expose()
    @ApiProperty({
        format: 'uuid',
        example: '4083ed8b-b780-446e-9348-b60a09c12619',
        description: 'Id do posto de teste criado.',
    })
    stationId: string;

    @Expose()
    @ApiProperty({ example: 'Posto de teste 1a2b3c4d', description: 'Nome único, para a busca achar este posto' })
    name: string;

    @Expose()
    @ApiProperty({ example: -15.0021, description: 'Latitude exata do posto criado.' })
    lat: number;

    @Expose()
    @ApiProperty({ example: -57.4987, description: 'Longitude exata do posto criado.' })
    lng: number;
}
