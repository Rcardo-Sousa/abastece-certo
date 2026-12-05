import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SandboxGenerateTestContext } from './sandbox-generate-test-context.js';
import { SandboxGenerateTestContextDto } from './sandbox-generate-test-context.dto.js';
import { SandboxGenerateTestContextService } from './sandbox-generate-test-context.service.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';

@Controller('sandbox/generate-test-context')
@ApiTags('Sandbox')
export class SandboxGenerateTestContextController {
    constructor(private readonly service: SandboxGenerateTestContextService) {}

    @Post()
    @ApiOperation({
        operationId: 'SandboxGenerateTestContext',
        summary: 'Criar posto de teste',
        description: `Cria um **posto de teste** num ponto aleatório perto de \`lat\`/\`lng\` (padrão: fora de Cuiabá, longe dos postos reais),
com nome único (\`Posto de teste 1a2b3c4d\`). Os system tests usam para ter dados próprios e apagam no fim.

**Só existe fora de produção** (\`NODE_ENV\` diferente de \`production\`).`,
    })
    @ApiCreatedResponse({ type: SandboxGenerateTestContext, description: 'O posto criado.' })
    @ApiErrorResponses({ badRequest: 'lat/lng fora da faixa.' })
    execute(@Body() payload: SandboxGenerateTestContextDto) {
        return this.service.execute(payload);
    }
}
