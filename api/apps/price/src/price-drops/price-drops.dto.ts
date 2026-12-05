import { ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsUUID, ValidateIf } from 'class-validator';
import { PriceFilterDto } from '#lib/@base/dto/price-filter.dto.js';
import { STATION_MAX_IDS } from '#lib/model/constants/station.constants.js';
import { TransformList } from '#lib/shared/custom-class-transformer/transform-list.js';

const IDS_MESSAGE = `Parâmetro "ids" deve ter de 1 a ${STATION_MAX_IDS} ids separados por vírgula.`;

/** GET /api/prices/drops?days&city&fuel&ids — `ids` limita às quedas dos favoritos. */
export class PriceDropsDto extends PriceFilterDto {
    @ApiPropertyOptional({
        type: String,
        example: '4083ed8b-b780-446e-9348-b60a09c12619,9b1c2d3e-0000-4000-8000-000000000001',
        description: 'Só as quedas destes postos (favoritos), separados por vírgula. Até 50.',
    })
    @TransformList()
    @ValidateIf((_, value) => value !== undefined)
    @IsArray({ message: IDS_MESSAGE })
    @ArrayMinSize(1, { message: IDS_MESSAGE })
    @ArrayMaxSize(STATION_MAX_IDS, { message: IDS_MESSAGE })
    @IsUUID('all', { each: true, message: IDS_MESSAGE })
    ids?: string[];
}
