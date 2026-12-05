import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Dashboard } from './dashboard.js';
import { DashboardDto } from './dashboard.dto.js';
import { DashboardService } from './dashboard.service.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';

@Controller('dashboard')
@ApiTags('Dashboard')
export class DashboardController {
    constructor(private readonly service: DashboardService) {}

    @Get()
    @ApiOperation({
        operationId: 'Dashboard',
        summary: 'Painel de preços (tudo de uma vez)',
        description: `Tudo o que a tela de **painel** mostra, numa chamada só:
- \`totals\`: postos no mapa, quantos têm preço no período e quantos têm preço da última semana;
- \`fuels\`: comparação entre combustíveis (sempre todos), com média, menor, maior e os postos mais barato e mais caro;
- \`byCity\`: postos e média por cidade (sempre todas as cidades);
- \`history\`: evolução semana a semana;
- \`freshness\`: de quando são os dados (última coleta da ANP, último envio de motorista);
- \`drops\`: as maiores quedas de preço do período.

\`fuel\` filtra a evolução, as quedas e a média por cidade; \`city\` filtra tudo menos a distribuição por cidade.
Cache de 5 minutos por combinação de filtros.`,
    })
    @ApiOkResponse({ type: Dashboard, description: 'O painel completo para os filtros informados.' })
    @ApiErrorResponses({ badRequest: 'days fora de 7 a 365, cidade ou combustível desconhecido.' })
    execute(@Query() payload: DashboardDto) {
        return this.service.execute(payload);
    }
}
