import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthCheck } from '@nestjs/terminus';
import { HealthcheckServerService } from './healthcheck-server.service.js';

@Controller('health')
@ApiTags('Healthcheck')
export class HealthcheckServerController {
    constructor(private readonly service: HealthcheckServerService) {}

    @Get()
    @HealthCheck()
    @ApiOperation({
        operationId: 'HealthcheckServer',
        summary: 'Saúde da API (banco e Redis)',
        description: `Verifica se a API consegue falar com o **PostgreSQL** (consulta simples) e com o **Redis** (grava uma chave de teste),
cada um com limite de 1,5 s.

- **200** \`{ "status": "ok" }\`: tudo no ar.
- **503** \`{ "status": "error" }\`: banco ou Redis fora; \`error\` diz qual.

Quem usa: o **Render** (\`healthCheckPath\`) para decidir se o deploy subiu, e o site para mostrar o aviso
"Sem conexão com o servidor" quando a API não responde.`,
    })
    execute() {
        return this.service.execute();
    }
}
