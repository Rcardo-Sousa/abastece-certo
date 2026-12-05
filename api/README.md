# API — Abastece Certo

Back-end em **NestJS 12** (TypeScript, ESM) com **PostgreSQL + PostGIS**, **Redis** e **TypeORM**.
A organização segue o padrão do projeto `condominium-service`: **uma pasta por ação HTTP**, regras
compartilhadas em `domain/`, banco em `libs/model/` e infraestrutura em `libs/`.

Documentação interativa (Swagger) com a API rodando: **http://localhost:3000/api**.

## 0. Como rodar

Precisa de Node.js 22.22.3+ e do Docker (passo a passo completo, com o site, no
[README da raiz](../README.md)).

```bash
docker compose up -d           # na raiz do projeto: PostgreSQL/PostGIS e Redis
cd api
cp .env.example .env           # banco e Redis locais (Docker)
npm ci                         # exatamente as versões do package-lock.json
npm run start:dev              # API e documentação (Swagger) em http://localhost:3000/api
```

Ao subir, a API aplica as migrations (cria as tabelas). Na primeira vez o banco está vazio:

```bash
npm run stations:import        # postos do OpenStreetMap
npm run anp:import             # cadastro e preços da ANP
npm run anp:history            # opcional: 6 meses de histórico para os gráficos
```

Confira: `curl http://localhost:3000/api/health` responde `{"status":"ok", ...}`.

> **Cuidado com o `.env`:** se o `api/.env` apontar para o banco de produção (Neon), os
> comandos `anp:*`, `stations:import` e os envios do site gravam lá. Para desenvolver, use o
> banco do Docker. Os testes de sistema e de integração se recusam a rodar fora da máquina local.

O código compilado vai para `dist/` (`dist/apps/server/src/main.js`). Se aparecerem arquivos
`.js` dentro de `apps/`, `domain/` ou `libs/`, é um `npm run start:dev` antigo ainda aberto:
feche, apague os `.js` e rode de novo.

## 1. Estrutura de pastas

```
api/
├── apps/                          o que a API faz (uma pasta por área)
│   ├── server/src/                main.ts (sobe a API) e abastece-certo.module.ts (módulo raiz)
│   ├── station/src/               postos
│   │   ├── stations/              GET  /api/stations                       mapa: postos no raio
│   │   ├── stations-batch/        GET  /api/stations/batch                 favoritos
│   │   ├── stations-search/       GET  /api/stations/search                busca por nome/endereço
│   │   ├── station-history/       GET  /api/stations/:stationId/history    gráfico do posto
│   │   ├── station-compare/       GET  /api/stations/:stationId/compare    posto × vizinhos
│   │   ├── station-price-report/  POST /api/stations/:stationId/prices     motorista informa preço
│   │   └── station-rate/          POST /api/stations/:stationId/ratings    motorista avalia
│   ├── price/src/                 price-averages/, price-history/, price-drops/
│   ├── ranking/src/ranking/       GET  /api/ranking                        custo real
│   ├── dashboard/src/             dashboard/, dashboard-stations/          painel
│   ├── healthcheck/src/           healthcheck-server/                      GET /api/health
│   ├── job/src/                   anp-import/ (cron diário), anp-history-import/, station-import/
│   └── sandbox/src/               cria/apaga postos de teste (só fora de produção)
├── domain/                        regras usadas por mais de uma ação
│   ├── station/                   consulta-base de postos (preços + avaliações), importação do OSM
│   ├── price/                     médias, histórico semanal, quedas de preço
│   ├── ranking/                   o cálculo do custo real (a regra principal do projeto)
│   ├── price-cache/               cache dos cálculos no Redis, invalidado quando entra preço
│   └── anp-import/                cadastro da ANP → postos → preços (com lock no Postgres)
├── libs/
│   ├── @base/                     BaseService (erros), BasePagination, DTOs compartilhados
│   ├── model/                     banco: entities, repositories, enums, constants, migrations
│   ├── gateways/                  serviços externos: ANP e OpenStreetMap (Overpass)
│   ├── shared/                    config (.env), cache, filtro de erros, tradução, site estático,
│   │                              decorators de validação e de conversão
│   ├── config/                    configuração do app no main.ts: CORS, validação, Swagger, porta
│   └── utils/                     funções pequenas, uma por arquivo
├── i18n/pt-BR/default.json        mensagens de erro em português
├── test/
│   ├── unit/                      testes unitários (sem banco)
│   ├── system-test/               testes contra a API no ar (@api/ = um helper por endpoint)
│   └── integration/               domínio de verdade contra o banco local
├── scripts/migration-create.mjs   gera a migration a partir das entities
└── .claude/skills/                skills do projeto (criar ação, testes, migrations)
```

## 2. O caminho de uma requisição

```
GET /api/stations/:stationId/history?days=30
        │
        ▼
Controller ............ só recebe e repassa         station-history.controller.ts
        │  ValidationPipe valida e converte o DTO   station-history.dto.ts  ("30" → 30)
        ▼
Service ............... a regra da ação             station-history.service.ts
        │  usa o domínio (regras compartilhadas)    domain/station/station-domain.service.ts
        │  e os repositories (banco)                libs/model/repositories/price.repository.ts
        ▼
Classe de resposta .... o formato do JSON           station-history.ts  (plainToInstance)
        │
        ▼
JSON  [{ "fuel": "gasolina", "value": 6.19, "source": "anp", "collectedOn": "2026-11-25" }]
```

Se algo dá errado, o service chama `this.notFoundThrow('STATION_NOT_FOUND')`. O filtro de erros
transforma o código `StationHistoryService.STATION_NOT_FOUND` na mensagem de
`i18n/pt-BR/default.json`:

```json
{ "exception": "NotFoundException", "code": "StationHistoryService.STATION_NOT_FOUND",
  "message": "Posto não encontrado.", "statusCode": 404, "path": "/api/stations/.../history" }
```

## 3. Padrões

### Ação HTTP: uma pasta, cinco arquivos

`apps/<módulo>/src/<módulo>-<ação>/`:

| Arquivo | Papel |
| --- | --- |
| `<ação>.controller.ts` | rota (`@Controller('stations/:stationId/history')`), um método `execute`, sem regra |
| `<ação>.dto.ts` | o que a API **espera**: validação (class-validator) e conversão da query |
| `<ação>.service.ts` | a regra da ação; estende `BaseService`; um método `execute` |
| `<ação>.ts` | o que a API **devolve**: classe com `@Expose` (e `@Transform` quando precisa formatar) |
| `<ação>.module.ts` | registra só o próprio controller e service |

O módulo da área (`station.module.ts`) só importa os módulos das ações. Ação sem entrada
(`price-averages`) não tem DTO.

### DTO (entrada)

- Números da query chegam como texto: `@TransformNumber(180)` converte e aplica o padrão.
- `@IsNumberBetween(7, 365)` e `@IsOneOf(FuelEnum)` validam com a mensagem que o site mostra.
- Filtro opcional: `@TransformOptional()` + `@ValidateIf(...)` (`?city=` vazio = não informado).
- O `ValidationPipe` (em `libs/config`) usa `whitelist`: campos que o DTO não declara são descartados.

### Resposta (saída)

O service devolve sempre `plainToInstance(Classe, dados, { excludeExtraneousValues: true })`:
só sai o que tem `@Expose`. Conversões de formato (número do Postgres, data ISO, objeto aninhado)
ficam na classe com `@Transform`, sem um "map" antes. As classes também alimentam o Swagger.

### Domain

Regra usada por mais de uma ação, ou por ação e job: fica em `domain/<nome>/` com
`<nome>-domain.service.ts`, `<nome>-domain.module.ts` e `<nome>.domain.ts` (tipos).
Exemplo: o ranking (`domain/ranking/ranking-domain.service.ts`) tem a metodologia escrita no topo.

### Banco (`libs/model`)

- **Entities** descrevem as tabelas (`Station`, `Price`, `StationRating`). Conferido com o TypeORM:
  as entities batem exatamente com o banco ("No changes in database schema were found").
- **Repositories** (`StationRepository`...) são injetados nos services; consultas com PostGIS
  ficam em SQL (`repository.query`), as simples usam o query builder.
- **Enums e constants**: combustíveis, fontes, cidades, limites de preço, raios, TTLs do cache.
- **Migrations**: o esquema só muda por migration (`synchronize: false`), geradas a partir das
  entities com `npm run migration:create` (seção 5).

### Atalhos de import

`#apps/...`, `#domain/...` e `#lib/...` são *subpath imports* do Node (campo `imports` do
`package.json`): funcionam sem webpack, no build, nos testes e no editor.

```ts
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { RankingDomainService } from '#domain/ranking/ranking-domain.service.js';
```

### Outros

| Assunto | Onde | Como |
| --- | --- | --- |
| Erros | `libs/@base/base.service.ts`, `libs/shared/custom-interceptor/` | código `Service.CODIGO` → mensagem em `i18n/pt-BR` |
| Cache | `domain/price-cache/` | Redis; preço novo sobe a "versão" e invalida tudo de uma vez |
| Limite de envios | `@UseGuards(ThrottlerGuard)` nos POST | 10 por minuto e 100 por dia, por IP |
| Variáveis de ambiente | `libs/shared/custom-config/` | uma função por grupo, validada ao subir a API |
| Serviços externos | `libs/gateways/` | `AnpGateway`, `OverpassGateway` (só baixam e convertem) |
| Jobs | `apps/job/src/` | `*.job.ts` (cron) + `*.service.ts` + `*.cli.ts` (comando de terminal) |
| Site em produção | `libs/shared/custom-static/` | a API serve `web/dist`; `/api/*` continua com a API |

## 4. Como criar um endpoint novo

Exemplo: `GET /api/stations/:stationId/ratings` (lista de avaliações).

1. Crie `apps/station/src/station-ratings/` com os cinco arquivos (copie uma ação parecida, como
   `station-history/`).
2. `station-ratings.dto.ts`: os parâmetros, com validação e mensagens em português.
3. `station-ratings.ts`: a classe de resposta com `@Expose` e `@ApiProperty`.
4. `station-ratings.service.ts`: estende `BaseService`, injeta o repository e termina com
   `plainToInstance(...)`. Erro de regra: `this.notFoundThrow('CODIGO')` e a mensagem em
   `i18n/pt-BR/default.json`.
5. `station-ratings.controller.ts`: `@Controller(...)`, `@ApiTags`, um `execute`.
6. `station-ratings.module.ts` e importe-o em `apps/station/src/station.module.ts`.
7. System test: helper em `test/system-test/@api/station/api-station-ratings.ts` e spec em
   `test/system-test/station/station-ratings/station-ratings.st.spec.ts`.

A skill `.claude/skills/abastece-api-action` descreve esse passo a passo para o assistente.

## 5. Banco e migrations

```bash
# 1. altere a entity em libs/model/entities/
# 2. gere a migration comparando com o banco LOCAL (o script recusa outro)
npm run migration:create -- AddStationPhone
# 3. revise o SQL gerado em libs/model/migrations/ e aplique
npm run migration:run
```

O script gera o arquivo, marca `// @generated-by migration:create` e registra a classe em
`libs/model/migrations.ts`. A API aplica as pendentes ao subir (`migrationsRun`).

## 6. Testes

| Tipo | Comando | Precisa de |
| --- | --- | --- |
| Unitários (`test/unit`) | `npm test` | nada |
| System tests (`test/system-test`) | `npm run test:st` | API no ar (localhost:3000) com banco local |
| Integração (`test/integration`) | `npm run test:it` | Postgres e Redis locais (Docker) |

System tests seguem o padrão do condominium: `@api/<módulo>/api-<módulo>-<ação>.ts` (um helper
tipado com o DTO e a resposta da própria API) e um spec de sucesso por ação
(`<ação>.st.spec.ts`); cada erro de regra tem o seu arquivo (`<ação>@<caso>.st.spec.ts`).
Cada spec cria o próprio posto pelo sandbox e o apaga no fim. Os system tests e os de integração
**se recusam a rodar contra algo que não seja a máquina local**.

## 7. Scripts

| Comando | O que faz |
| --- | --- |
| `npm run start:dev` | API com recarga automática (porta 3000) |
| `npm run build` / `npm run start:prod` | build e API de produção (`dist/apps/server/src/main.js`) |
| `npm test` / `npm run test:st` / `npm run test:it` | testes (seção 6) |
| `npm run typecheck` / `npm run lint` / `npm run format` | tipos (tsc), lint (oxlint), Prettier |
| `npm run stations:import` | importa/atualiza os postos do OpenStreetMap |
| `npm run anp:import` | importa o cadastro e os preços da ANP (o mesmo que o job das 06:00) |
| `npm run anp:history -- 6` | histórico mensal da ANP (1 a 24 meses) |
| `npm run migration:create -- Nome` / `migration:run` / `migration:revert` | migrations (seção 5) |

## 8. O que veio do condominium-service e o que mudou

Veio igual: pastas `apps/` (uma pasta por ação, cinco arquivos, `execute`), `domain/`, `libs/`
(`@base`, `model`, `gateways`, `shared`, `config`, `utils`), `BaseService` com erros por código e
tradução, entities + repositories + `ModelModule`, `custom-config` por grupo, respostas com
`plainToInstance`, Swagger, jobs em `apps/job`, sandbox para testes, system tests com `@api/`,
Prettier (4 espaços, 120 colunas) e skills do projeto.

Mudou, de propósito:

| condominium-service | Aqui | Por quê |
| --- | --- | --- |
| NestJS 10, CommonJS, webpack | NestJS 12, ESM, `tsc` | versão atual do Nest (só ESM) |
| aliases `@lib/...` do webpack | `#lib/...` do Node | funciona sem bundler |
| Jest + ESLint | Vitest + oxlint | já usados no projeto, mais rápidos |
| rotas `/v1/...` com versionamento | rotas sem versão (as mesmas de antes) | o site e o app Android já usam essas URLs |
| enums traduzidos `{ key, value }` | enums simples | mantém o contrato que o site e o app leem |
| `nestjs-i18n` com 3 idiomas | um JSON em português | o app só existe em português |
| autenticação e permissões | sem login | decisão do projeto (favoritos no aparelho) |
| gerador `hygen` | skill `.claude/skills/abastece-api-action` | o passo a passo fica com o assistente |
