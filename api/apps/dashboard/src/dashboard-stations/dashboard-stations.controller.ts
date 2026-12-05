import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DashboardStations } from './dashboard-stations.js';
import { DashboardStationsDto } from './dashboard-stations.dto.js';
import { DashboardStationsService } from './dashboard-stations.service.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';

@Controller('dashboard/stations')
@ApiTags('Dashboard')
export class DashboardStationsController {
    constructor(private readonly service: DashboardStationsService) {}

    @Get()
    @ApiOperation({
        operationId: 'DashboardStations',
        summary: 'Tabela de preços por posto (paginada)',
        description: `O **último preço de cada posto** no período, para um combustível, em páginas de 20 linhas.
É a tabela no fim do painel.

Ordenação: \`price\` (mais barato primeiro), \`name\` (A a Z) ou \`date\` (coleta mais recente primeiro).`,
    })
    @ApiOkResponse({
        type: DashboardStations,
        description: 'Uma página da tabela, com o total de linhas para montar a paginação.',
    })
    @ApiErrorResponses({ badRequest: 'days, page ou sort inválidos, ou cidade/combustível desconhecido.' })
    execute(@Query() payload: DashboardStationsDto) {
        return this.service.execute(payload);
    }
}
