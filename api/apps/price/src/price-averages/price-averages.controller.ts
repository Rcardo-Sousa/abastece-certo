import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PriceAveragesItem } from './price-averages.js';
import { PriceAveragesService } from './price-averages.service.js';

@Controller('prices/averages')
@ApiTags('Price')
export class PriceAveragesController {
    constructor(private readonly service: PriceAveragesService) {}

    @Get()
    @ApiOperation({
        operationId: 'PriceAverages',
        summary: 'Média da região por combustível',
        description: `Média de preço de Cuiabá e Várzea Grande para cada combustível.

Cada posto entra **uma vez**, com o seu preço mais recente dos últimos 15 dias (ANP ou motorista).
Assim um posto com muitos envios não puxa a média. O site usa para mostrar "R$ 0,16 abaixo da média"
e para avisar quando um preço informado está muito longe da média.

Cache de 5 minutos, invalidado quando entra preço novo.`,
    })
    @ApiOkResponse({
        type: [PriceAveragesItem],
        description: 'Uma média por combustível (só os que têm preço recente).',
    })
    execute() {
        return this.service.execute();
    }
}
