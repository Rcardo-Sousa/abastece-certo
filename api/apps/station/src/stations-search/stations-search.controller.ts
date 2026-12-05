import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StationsSearchItem } from './stations-search.js';
import { StationsSearchDto } from './stations-search.dto.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';
import { StationsSearchService } from './stations-search.service.js';

@Controller('stations/search')
@ApiTags('Station')
export class StationsSearchController {
    constructor(private readonly service: StationsSearchService) {}

    @Get()
    @ApiOperation({
        operationId: 'StationsSearch',
        summary: 'Buscar postos por texto',
        description: `Procura postos pelo texto em **nome, bandeira, endereço ou cidade**, sem diferenciar acentos ou maiúsculas
("varzea" acha "Várzea Grande"). Devolve até 8 resultados, em ordem alfabética.

Usado pela **caixa de busca do mapa**: o resultado traz só o necessário para listar e centralizar o mapa no posto.`,
    })
    @ApiOkResponse({ type: [StationsSearchItem], description: 'Até 8 postos que contêm o texto.' })
    @ApiErrorResponses({ badRequest: 'q com menos de 2 ou mais de 80 caracteres.' })
    execute(@Query() payload: StationsSearchDto) {
        return this.service.execute(payload);
    }
}
