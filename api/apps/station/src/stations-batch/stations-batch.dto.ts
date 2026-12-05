import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsUUID, ValidateIf } from 'class-validator';
import { STATION_MAX_IDS } from '#lib/model/constants/station.constants.js';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';
import { TransformList } from '#lib/shared/custom-class-transformer/transform-list.js';
import { TransformNumber } from '#lib/shared/custom-class-transformer/transform-number.js';

const IDS_MESSAGE = `Parâmetro "ids" deve ter de 1 a ${STATION_MAX_IDS} ids separados por vírgula.`;

/** GET /api/stations/batch?ids=a,b&lat&lng — a posição é opcional (só para a distância). */
export class StationsBatchDto {
    @ApiProperty({
        type: String,
        example: '4083ed8b-b780-446e-9348-b60a09c12619,9b1c2d3e-0000-4000-8000-000000000001',
        description: `Ids dos postos separados por vírgula (de 1 a ${STATION_MAX_IDS}).`,
    })
    @TransformList()
    @IsArray({ message: IDS_MESSAGE })
    @ArrayMinSize(1, { message: IDS_MESSAGE })
    @ArrayMaxSize(STATION_MAX_IDS, { message: IDS_MESSAGE })
    @IsUUID('all', { each: true, message: IDS_MESSAGE })
    ids: string[];

    @ApiPropertyOptional({
        example: -15.601,
        description: 'Latitude do motorista. Com lng, cada posto vem com a distância.',
    })
    @TransformNumber()
    @ValidateIf((_, value) => value !== undefined)
    @IsNumberBetween(-90, 90)
    lat?: number;

    @ApiPropertyOptional({ example: -56.097, description: 'Longitude do motorista.' })
    @TransformNumber()
    @ValidateIf((_, value) => value !== undefined)
    @IsNumberBetween(-180, 180)
    lng?: number;
}
