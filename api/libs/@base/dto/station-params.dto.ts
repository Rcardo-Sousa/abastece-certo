import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

/** `:stationId` das rotas /stations/:stationId/... */
export class StationParamsDto {
    @ApiProperty({
        format: 'uuid',
        example: '4083ed8b-b780-446e-9348-b60a09c12619',
        description: 'Id do posto (vem de `GET /api/stations`, da busca ou dos favoritos).',
    })
    @IsUUID('all', { message: 'Parâmetro "stationId" deve ser um id de posto válido.' })
    stationId: string;
}
