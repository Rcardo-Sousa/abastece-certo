import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StationParamsDto } from '#lib/@base/dto/station-params.dto.js';
import { StationHistoryItem } from './station-history.js';
import { StationHistoryDto } from './station-history.dto.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';
import { StationHistoryService } from './station-history.service.js';

@Controller('stations/:stationId/history')
@ApiTags('Station')
export class StationHistoryController {
    constructor(private readonly service: StationHistoryService) {}

    @Get()
    @ApiOperation({
        operationId: 'StationHistory',
        summary: 'Histórico de preços do posto',
        description: `Todos os preços registrados do posto no período (ANP e motoristas), do mais antigo ao mais novo.
Alimenta o **gráfico de evolução** no detalhe do posto.

Pode haver mais de um preço no mesmo dia para o mesmo combustível quando as fontes são diferentes (ANP e motorista).`,
    })
    @ApiOkResponse({
        type: [StationHistoryItem],
        description: 'Preços do posto no período, do mais antigo ao mais novo.',
    })
    @ApiErrorResponses({
        badRequest: 'stationId não é um UUID ou days fora de 7 a 365.',
        notFound: 'O posto não existe (code: StationHistoryService.STATION_NOT_FOUND).',
    })
    execute(@Param() { stationId }: StationParamsDto, @Query() payload: StationHistoryDto) {
        return this.service.execute(stationId, payload);
    }
}
