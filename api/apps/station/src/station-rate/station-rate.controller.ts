import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { StationParamsDto } from '#lib/@base/dto/station-params.dto.js';
import { StationRate } from './station-rate.js';
import { StationRateDto } from './station-rate.dto.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';
import { StationRateService } from './station-rate.service.js';

@Controller('stations/:stationId/ratings')
@ApiTags('Station')
@UseGuards(ThrottlerGuard)
export class StationRateController {
    constructor(private readonly service: StationRateService) {}

    @Post()
    @ApiOperation({
        operationId: 'StationRate',
        summary: 'Motorista avalia o posto',
        description: `Registra uma avaliação de **1 a 5 estrelas** para o posto, sem login e sem comentário (nada para moderar).
Devolve o novo resumo, já com a avaliação enviada.

Mesmo limite de envios dos preços: 10 por minuto e 100 por dia por IP.`,
    })
    @ApiCreatedResponse({ type: StationRate, description: 'Novo resumo das avaliações do posto.' })
    @ApiErrorResponses({
        badRequest: 'stars não é um inteiro de 1 a 5.',
        notFound: 'O posto não existe (code: StationRateService.STATION_NOT_FOUND).',
        tooManyRequests: true,
    })
    execute(@Param() { stationId }: StationParamsDto, @Body() payload: StationRateDto) {
        return this.service.execute(stationId, payload);
    }
}
