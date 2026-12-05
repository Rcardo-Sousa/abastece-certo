import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StationParamsDto } from '#lib/@base/dto/station-params.dto.js';
import { StationCompare } from './station-compare.js';
import { StationCompareDto } from './station-compare.dto.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';
import { StationCompareService } from './station-compare.service.js';

@Controller('stations/:stationId/compare')
@ApiTags('Station')
export class StationCompareController {
    constructor(private readonly service: StationCompareService) {}

    @Get()
    @ApiOperation({
        operationId: 'StationCompare',
        summary: 'Comparar o posto com os vizinhos',
        description: `Compara o preço do posto com os outros postos que têm preço recente (até 15 dias) do mesmo combustível dentro do raio.
Responde "este posto é o **3º mais barato de 12** num raio de 3 km, média R$ 6,51, o mais barato é o Posto X a 1,2 km".

Cache de 5 minutos, invalidado quando entra preço novo.`,
    })
    @ApiOkResponse({
        type: StationCompare,
        description: 'A posição do posto entre os vizinhos e o mais barato do raio.',
    })
    @ApiErrorResponses({
        badRequest: 'stationId inválido, combustível desconhecido ou raio fora de 500 a 20.000 m.',
        notFound:
            'O posto não tem preço recente deste combustível, ou não existe (code: StationCompareService.PRICE_NOT_FOUND).',
    })
    execute(@Param() { stationId }: StationParamsDto, @Query() payload: StationCompareDto) {
        return this.service.execute(stationId, payload);
    }
}
