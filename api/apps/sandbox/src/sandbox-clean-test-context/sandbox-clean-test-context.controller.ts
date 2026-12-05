import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SandboxCleanTestContext } from './sandbox-clean-test-context.js';
import { SandboxCleanTestContextDto } from './sandbox-clean-test-context.dto.js';
import { SandboxCleanTestContextService } from './sandbox-clean-test-context.service.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';

@Controller('sandbox/clean-test-context')
@ApiTags('Sandbox')
export class SandboxCleanTestContextController {
    constructor(private readonly service: SandboxCleanTestContextService) {}

    @Post()
    @HttpCode(200)
    @ApiOperation({
        operationId: 'SandboxCleanTestContext',
        summary: 'Apagar posto de teste',
        description: `Apaga um posto criado pelo sandbox, com os preços e avaliações dele (em cascata).
Só apaga postos de teste: um posto real nunca é removido por esta rota.

**Só existe fora de produção.**`,
    })
    @ApiOkResponse({ type: SandboxCleanTestContext, description: 'Posto de teste apagado.' })
    @ApiErrorResponses({
        badRequest: 'stationId inválido.',
        notFound: 'Não existe posto de teste com esse id (code: SandboxCleanTestContextService.STATION_NOT_FOUND).',
    })
    execute(@Body() payload: SandboxCleanTestContextDto) {
        return this.service.execute(payload);
    }
}
