import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Ranking } from './ranking.js';
import { RankingDto } from './ranking.dto.js';
import { RankingService } from './ranking.service.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';

@Controller('ranking')
@ApiTags('Ranking')
export class RankingController {
    constructor(private readonly service: RankingService) {}

    @Get()
    @ApiOperation({
        operationId: 'Ranking',
        summary: 'Onde vale a pena abastecer (custo real)',
        description: `Ordena os postos do raio pelo **custo real** do abastecimento, e não só pelo preço da bomba:

\`\`\`
custo real = litros × preço  +  combustível gasto para ir e voltar até o posto
trajeto    = (2 × distância em km ÷ km por litro) × preço
\`\`\`

Assim um posto R$ 0,10 mais barato, mas a 8 km, pode sair mais caro que o vizinho.

- Entram só postos com preço do combustível coletado há **até 15 dias**; até 7 dias, \`confidence: "alta"\`.
- Empate no custo: o mais perto primeiro.
- \`savings\` compara com o **posto com preço mais próximo** do motorista (o que ele pagaria sem consultar o app).
- Padrão: moto, 10 litros, 35 km/l. A distância é em linha reta, então o custo é uma **estimativa**.
- A posição é arredondada para ~100 m: motoristas próximos dividem o mesmo resultado em cache (2 minutos).`,
    })
    @ApiOkResponse({
        type: Ranking,
        description: 'Postos ordenados pelo custo real, com o posto de referência da economia.',
    })
    @ApiErrorResponses({
        badRequest: 'lat/lng ausentes, raio, litros ou km/l fora da faixa, ou combustível desconhecido.',
    })
    execute(@Query() payload: RankingDto) {
        return this.service.execute(payload);
    }
}
