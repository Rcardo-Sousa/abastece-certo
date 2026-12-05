import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StationsBatchItem } from './stations-batch.js';
import { StationsBatchDto } from './stations-batch.dto.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';
import { StationsBatchService } from './stations-batch.service.js';

@Controller('stations/batch')
@ApiTags('Station')
export class StationsBatchController {
    constructor(private readonly service: StationsBatchService) {}

    @Get()
    @ApiOperation({
        operationId: 'StationsBatch',
        summary: 'Postos pelos ids (favoritos)',
        description: `Busca até 50 postos pelos ids, no mesmo formato de \`GET /api/stations\`. Usado pela tela de **favoritos**:
os favoritos ficam salvos no aparelho (sem login) e o site pede os dados atualizados de uma vez.

\`lat\`/\`lng\` são opcionais: com eles, cada posto vem com a distância; sem eles, \`distanceMeters\` é \`null\`.
Ids que não existem são ignorados (a lista pode voltar menor).`,
    })
    @ApiOkResponse({
        type: [StationsBatchItem],
        description: 'Os postos encontrados, do mais próximo ao mais distante (ou por nome, sem posição).',
    })
    @ApiErrorResponses({ badRequest: 'ids ausentes, inválidos ou mais de 50.' })
    execute(@Query() payload: StationsBatchDto) {
        return this.service.execute(payload);
    }
}
