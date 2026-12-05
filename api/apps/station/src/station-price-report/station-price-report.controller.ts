import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { StationParamsDto } from '#lib/@base/dto/station-params.dto.js';
import { StationPriceReport } from './station-price-report.js';
import { StationPriceReportDto } from './station-price-report.dto.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';
import { StationPriceReportService } from './station-price-report.service.js';

@Controller('stations/:stationId/prices')
@ApiTags('Station')
@UseGuards(ThrottlerGuard)
export class StationPriceReportController {
    constructor(private readonly service: StationPriceReportService) {}

    @Post()
    @ApiOperation({
        operationId: 'StationPriceReport',
        summary: 'Motorista informa um preço',
        description: `Registra o preço que o motorista viu na bomba (\`source: "driver"\`). Sem login.

Regras:
- valor entre **R$ 2 e R$ 15** (fora disso é erro de digitação); guardado com até 3 casas;
- **um preço por combustível, posto e dia** (dia de Cuiabá): enviar de novo no mesmo dia **substitui** o anterior;
- **limite de envios** por IP: 10 por minuto e 100 por dia;
- invalida o cache de preços: ranking, médias e painel passam a considerar o preço na hora.

O site avisa antes de enviar quando o valor está mais de 20% longe da média da região.`,
    })
    @ApiCreatedResponse({
        type: StationPriceReport,
        description: 'O preço gravado (ou atualizado, se já havia um envio hoje).',
    })
    @ApiErrorResponses({
        badRequest:
            'Combustível desconhecido, valor fora de R$ 2 a 15 ou valor que não é número (code: VALIDATION_ERROR).',
        notFound: 'O posto não existe (code: StationPriceReportService.STATION_NOT_FOUND).',
        tooManyRequests: true,
    })
    execute(@Param() { stationId }: StationParamsDto, @Body() payload: StationPriceReportDto) {
        return this.service.execute(stationId, payload);
    }
}
