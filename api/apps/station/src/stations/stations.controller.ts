import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StationsItem } from './stations.js';
import { StationsDto } from './stations.dto.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';
import { StationsService } from './stations.service.js';

@Controller('stations')
@ApiTags('Station')
export class StationsController {
    constructor(private readonly service: StationsService) {}

    @Get()
    @ApiOperation({
        operationId: 'Stations',
        summary: 'Postos ao redor de um ponto',
        description: `Lista os postos dentro do raio a partir de \`lat\`/\`lng\`, do mais próximo para o mais distante (até 200).
É o que alimenta o **mapa** do site e do app.

Cada posto vem com:
- o **último preço de cada combustível** coletado nos últimos 30 dias (ANP ou motorista);
- a **distância** em metros até o ponto informado;
- o **resumo das avaliações** dos motoristas.

Posto sem preço recente vem com \`prices: []\` (o mapa mostra em cinza).`,
    })
    @ApiOkResponse({ type: [StationsItem], description: 'Postos no raio, do mais próximo ao mais distante.' })
    @ApiErrorResponses({ badRequest: 'lat/lng ausentes ou fora da faixa, ou raio fora de 100 a 20.000 m.' })
    execute(@Query() payload: StationsDto) {
        return this.service.execute(payload);
    }
}
