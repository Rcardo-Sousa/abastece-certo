import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PriceHistoryItem } from './price-history.js';
import { PriceHistoryDto } from './price-history.dto.js';
import { PriceHistoryService } from './price-history.service.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';

@Controller('prices/history')
@ApiTags('Price')
export class PriceHistoryController {
    constructor(private readonly service: PriceHistoryService) {}

    @Get()
    @ApiOperation({
        operationId: 'PriceHistory',
        summary: 'Evolução semanal dos preços',
        description: `Média, menor e maior preço **por semana** (semanas começando na segunda-feira) e por combustível, no período.
Alimenta o gráfico "semana a semana" do painel e, com \`stationId\`, o gráfico do detalhe do posto.

Semanas com poucos postos (\`stations\` baixo) têm amostra pequena: o site mostra esses pontos esmaecidos.`,
    })
    @ApiOkResponse({ type: [PriceHistoryItem], description: 'Uma linha por semana e combustível, em ordem de data.' })
    @ApiErrorResponses({
        badRequest: 'days fora de 7 a 365, cidade ou combustível desconhecido, ou stationId inválido.',
    })
    execute(@Query() payload: PriceHistoryDto) {
        return this.service.execute(payload);
    }
}
