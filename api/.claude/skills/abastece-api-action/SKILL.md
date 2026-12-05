---
name: abastece-api-action
description: >-
  Cria ou altera uma ação HTTP da API do Abastece Certo no padrão do projeto (pasta com cinco
  arquivos em apps/<módulo>/src/<módulo>-<ação>/, DTO com class-validator, resposta com
  plainToInstance, erros por código traduzidos em i18n/pt-BR). Use ao adicionar ou mudar um
  endpoint, um DTO, uma classe de resposta ou uma regra de negócio da API.
---

# Ação HTTP (Abastece Certo)

Uma ação nova ou alterada só está pronta com a pasta da ação **e** o system test (skill `abastece-st-tests`).

## 1. Pasta da ação

`apps/<módulo>/src/<módulo>-<ação>/` com cinco arquivos (ação sem entrada não tem `.dto.ts`):

```
<módulo>-<ação>.ts             # classe de resposta (@Expose + @ApiProperty)
<módulo>-<ação>.dto.ts         # entrada (class-validator + transformers de libs/shared)
<módulo>-<ação>.controller.ts  # rota; um método execute; sem regra
<módulo>-<ação>.service.ts     # extends BaseService; um método execute
<módulo>-<ação>.module.ts      # só o próprio controller e service
```

Registre o módulo da ação no agregador `apps/<módulo>/src/<módulo>.module.ts`.
Nomes: classe `StationHistoryController`, `StationHistoryService`, `StationHistoryDto`, resposta
`StationHistoryItem` (lista) ou `StationHistory` (objeto).

**Não mude as URLs existentes**: o site (`web/app/services`) e o app Android (`app/lib`) usam essas rotas.

## 2. Controller

```ts
@Controller('stations/:stationId/history')
@ApiTags('Station')
export class StationHistoryController {
    constructor(private readonly service: StationHistoryService) {}

    @Get()
    @ApiOperation({ summary: 'StationHistory', description: 'Todos os preços do posto no período' })
    @ApiOkResponse({ type: [StationHistoryItem] })
    execute(@Param() { stationId }: StationParamsDto, @Query() payload: StationHistoryDto) {
        return this.service.execute(stationId, payload);
    }
}
```

POST de motorista leva `@UseGuards(ThrottlerGuard)`. POST que não cria nada: `@HttpCode(200)`.

## 3. DTO

- Query numérica: `@TransformNumber(padrao)` + `@IsNumberBetween(min, max)`.
- Lista fechada: `@TransformDefault(Enum.X)` + `@IsOneOf(Enum)`.
- Opcional: `@TransformOptional()` + `@ValidateIf((_, value) => value !== undefined)` (nunca só `@IsOptional`, que deixa `null` passar).
- Reaproveite `libs/@base/dto/` (`StationParamsDto`, `StationLocationDto`, `PriceFilterDto`).
- Mensagens em português, no formato `Parâmetro "x" deve ser ...` (o site mostra ao usuário).

## 4. Service e resposta

```ts
async execute(stationId: string, { days }: StationHistoryDto): Promise<StationHistoryItem[]> {
    if (!(await this.stationDomainService.exists(stationId))) this.notFoundThrow('STATION_NOT_FOUND');
    const rows: object[] = await this.priceRepository.query(`...`, [stationId, days]);
    return plainToInstance(StationHistoryItem, rows, { excludeExtraneousValues: true });
}
```

- Uma única `plainToInstance` no fim. Não faça `rows.map(...)` para remodelar antes: renomear,
  aninhar, converter número/data vai em `@Expose` + `@Transform` na classe de resposta.
- Agregações (totais, posição, médias) ficam no service/domínio; o objeto que elas montam é a
  fonte da `plainToInstance`.
- Regra usada por mais de uma ação ou por um job vai para `domain/<nome>/<nome>-domain.service.ts`.
- Cálculo que depende de preço usa `PriceCacheDomainService.getOrSet`; gravou preço, chame `invalidate()`.

## 5. Erros

`this.notFoundThrow('CODIGO')` (ou `badRequestThrow`, `conflictThrow`, `unprocessableEntityThrow`) e a
tradução em `i18n/pt-BR/default.json`:

```json
"StationHistoryService": { "STATION_NOT_FOUND": "Posto não encontrado." }
```

O corpo de erro é `{ exception, code, message, data, statusCode, path }`; o site e o app leem `message`.

## 6. Imports

`#lib/...`, `#domain/...`, `#apps/...` e relativos dentro da própria pasta, sempre terminando em `.js`.
Nunca `import type` de uma classe injetada (a injeção de dependência lê o tipo em tempo de execução).

## 7. Antes de entregar

```bash
npm run typecheck && npm run lint && npm test
npm run build && npm run start:prod   # banco local
npm run test:st -- <filtro>           # com a API no ar
```

## Clean code

Nomes que dizem a intenção; funções pequenas com helpers privados nomeados pela regra; guard
clauses; comentário só para o "porquê"; altere apenas o necessário para o pedido.
