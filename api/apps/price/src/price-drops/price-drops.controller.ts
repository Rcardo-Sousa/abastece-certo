import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PriceDropsItem } from './price-drops.js';
import { PriceDropsDto } from './price-drops.dto.js';
import { PriceDropsService } from './price-drops.service.js';
import { ApiErrorResponses } from '#lib/@base/api-error-responses.decorator.js';

@Controller('prices/drops')
@ApiTags('Price')
export class PriceDropsController {
    constructor(private readonly service: PriceDropsService) {}

    @Get()
    @ApiOperation({
        operationId: 'PriceDrops',
        summary: 'Quedas de preço recentes',
        description: `Postos cujo **último preço ficou R$ 0,05 ou mais abaixo do preço anterior** do mesmo combustível, no período.
As maiores quedas vêm primeiro (até 20).

Com \`ids\`, considera só esses postos: é o que o site usa para avisar "baixou o preço em um posto favorito".`,
    })
    @ApiOkResponse({ type: [PriceDropsItem], description: 'Até 20 quedas, da maior para a menor.' })
    @ApiErrorResponses({ badRequest: 'Filtro inválido ou ids com mais de 50 postos.' })
    execute(@Query() payload: PriceDropsDto) {
        return this.service.execute(payload);
    }
}
