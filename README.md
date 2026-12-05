# Abastece Certo

Projeto da disciplina (UFMT · 2026/2): site e app Android para motoristas de aplicativo e
motoboys de Cuiabá e Várzea Grande encontrarem o combustível mais barato perto deles, e
saberem se o desvio até o posto compensa.

O que tem hoje, no site e no app, com os mesmos dados e regras:

- **Mapa** com o preço nos marcadores (dourado = tem preço, cinza = sem preço), agrupamento
  que mostra o menor preço do grupo, anéis de distância de 1, 2 e 5 km, busca e filtros por
  combustível e por preço. O cartão "melhor custo" mostra o posto que compensa mais.
- **Detalhes do posto**: preço de cada combustível com fonte e data, comparação com os
  postos vizinhos, histórico, nota dos motoristas, rota no Google Maps ou no Waze, favoritar,
  informar preço e avaliar.
- **Ranking** pelo custo real: abastecimento mais a ida e volta até o posto, com o consumo
  do seu veículo e a metodologia explicada na tela.
- **Favoritos** salvos no aparelho, com aviso quando o preço baixa.
- **Painel** com totais, médias, menor e maior preço, distribuição por cidade, histórico
  semanal (desde maio de 2026), atualização dos dados e maiores quedas.

Dados reais apenas: pesquisa de preços e cadastro da ANP, OpenStreetMap e preços enviados
pelos motoristas. Identidade visual em [DESIGN.md](DESIGN.md); produto em [PRODUCT.md](PRODUCT.md).

## Estrutura

```
abastece-certo/
├── api/                 back-end: NestJS 12 + PostgreSQL/PostGIS + Redis
│   │                    organização explicada em api/README.md
│   ├── apps/            uma pasta por ação HTTP: controller, dto, service, module e resposta
│   │                    (station, price, ranking, dashboard, healthcheck, job, sandbox)
│   ├── domain/          regras compartilhadas: postos, preços, ranking (custo real), cache, ANP
│   ├── libs/            model (entities, repositories, migrations), gateways (ANP, OSM),
│   │                    shared (config, cache, erros), config, @base, utils
│   └── test/            unit/, system-test/ (contra a API no ar), integration/ (banco local)
├── web/                 site: Nuxt 4 (SPA) + TypeScript + Pinia + Tailwind 4 + Leaflet
│   └── app/             organização explicada em web/README.md
│       ├── pages/       uma pasta por tela: .vue + .store.ts + .route.ts + components/
│       ├── routes/      todas as rotas, agrupadas por domínio
│       ├── services/    um arquivo por endpoint da API (Payload/Response)
│       ├── stores/      estado global (Pinia): preferências, favoritos, localização
│       ├── components/  componentes globais <X...> (botão, card, modal, gráficos)
│       ├── composables/ useShow, usePaginated, useForm, useParams
│       └── utils/ enums/ constants/ types/ layouts/
├── app/                 app Android: Flutter (MVVM, Riverpod, GoRouter, Dio)
│   └── lib/
│       ├── core/        HTTP, erros, JSON seguro, formatação, localização, armazenamento
│       ├── design_system/ cores, tema Material 3, marca e componentes
│       └── features/    stations, ranking, favorites, dashboard, preferences
│                        (cada uma com models, services, repositories, viewmodels, views)
├── apresentacao/        slides da disciplina e como-funciona.md (guia para explicar o projeto em aula)
├── brand/               símbolo (SVG) e ícones gerados
├── dist/                APK pronto (abastece-certo.apk)
├── render.yaml          deploy HTTPS grátis no Render (site + API)
├── DESIGN.md            identidade visual e componentes
└── docker-compose.yml   PostgreSQL 16 + PostGIS 3.4 e Redis 7
```

## Como rodar: passo a passo

O projeto tem três partes, e cada uma roda num terminal:

| Parte | O que é | Porta |
| --- | --- | --- |
| Banco | PostgreSQL + Redis, no Docker | 5432 e 6379 |
| Back-end | a API, na pasta `api/` | 3000 |
| Front-end | o site com o mapa, na pasta `web/` | 5173 |

### 0. Instale o que precisa (uma vez só)

- **Node.js 22.22.3 ou mais novo** (ou 24.15+; o Nuxt 4 pede isso). Confira com `node -v`.
- **Docker** com **Docker Compose**. Confira com `docker compose version`.
- **Git**, para baixar o projeto.

> No Linux, se o Docker reclamar de `permission denied`, adicione seu usuário ao grupo
> `docker` (`sudo usermod -aG docker $USER`) e abra uma nova sessão.

### 1. Baixe o projeto

```bash
git clone https://github.com/Rcardo-Sousa/abastece-certo.git
cd abastece-certo
```

### 2. Suba o banco de dados

Na raiz do projeto:

```bash
docker compose up -d
```

Confira se subiu:

```bash
docker compose ps
```

Os dois serviços, `db` e `redis`, devem aparecer como `Up (healthy)`. Na primeira vez, o
Docker baixa as imagens, o que leva um ou dois minutos.

> **A porta 5432 já está em uso?** Acontece quando já existe um PostgreSQL instalado na
> máquina. Veja em [Problemas comuns](#problemas-comuns).

### 3. Rode o back-end (API)

Num terminal, a partir da raiz do projeto:

```bash
cd api
cp .env.example .env      # no Windows (PowerShell): copy .env.example .env
npm ci                    # instala exatamente as versões do package-lock.json
npm run start:dev
```

Espere aparecer `Nest application successfully started`. Ao subir, a API cria as tabelas
do banco sozinha (migrations). **Deixe esse terminal aberto.**

> Use `npm ci`, não `npm install`: o `ci` instala exatamente o que está no
> `package-lock.json`. Use `npm install <pacote>` só para adicionar uma biblioteca nova.

Confira em outro terminal:

```bash
curl http://localhost:3000/api/health
```

A resposta deve começar com `{"status":"ok"`. Também dá para abrir esse endereço no navegador.

Todas as rotas, com os parâmetros e as respostas, estão na documentação interativa:
**http://localhost:3000/api** (dá para testar cada rota por ali).

> Como o código da API está organizado (uma pasta por rota, `domain/`, `libs/`) e como criar
> uma rota nova: [api/README.md](api/README.md).

### 4. Importe os postos e os preços (só na primeira vez)

O banco começa vazio. Em **outro terminal**, ainda na pasta `api/`:

```bash
cd api
npm run stations:import   # postos do OpenStreetMap: 1 a 5 minutos
npm run anp:import        # cadastro e preços da ANP: cerca de 1 minuto
npm run anp:history       # opcional: 6 meses de histórico da ANP para os gráficos (~5 min)
```

Rode nessa ordem: o primeiro traz os nomes dos postos, o segundo liga cada posto ao
cadastro da ANP e grava os preços. No fim, cada comando mostra um resumo, por exemplo
`138 postos importados ou atualizados.` e `ANP: 221 postos no cadastro (...) 506 preços novos`.

Depois disso, a API atualiza os preços da ANP **sozinha, todo dia às 06:00**, enquanto
estiver rodando. Os dois comandos podem rodar de novo quando quiser: atualizam o que já
existe e não duplicam nada.

> O servidor do OpenStreetMap (Overpass) é público e às vezes fica lento ou fora do ar.
> O importador tenta de novo algumas vezes. Se mesmo assim falhar, espere uns minutos e
> rode `npm run stations:import` outra vez.

### 5. Rode o front-end (site)

Num terminal novo, a partir da raiz do projeto:

```bash
cd web
cp .env.example .env      # no Windows (PowerShell): copy .env.example .env
npm ci
npm run dev
```

Espere aparecer `Ready … → http://localhost:5173/`. **Deixe esse terminal aberto.**

> **Só o site, sem rodar a API?** Em `web/.env`, troque para
> `NUXT_PUBLIC_API_URL=/api` e `API_PROXY_TARGET=https://abastece-certo.onrender.com`: o
> `npm run dev` repassa `/api` para a API do Render (dados reais). Envios de preço e avaliação
> vão para o banco de produção.
>
> Como o código do site está organizado: [web/README.md](web/README.md).

### 6. Abra o app

Acesse **http://localhost:5173** no navegador e confira:

- no mapa, preços em **dourado** (postos com preço) e bolinhas **cinza** (sem preço);
  uma faixa vermelha no topo só aparece se a API estiver fora;
- clicando num posto, o painel dele abre por cima do mapa e a URL vira `/posto/<id>`,
  com os preços, a nota e os botões **Informar preço** e **Avaliar**.

> O Nuxt DevTools (botão flutuante no canto da tela) só aparece em desenvolvimento.

### 7. App Android (opcional)

O APK pronto está em `dist/abastece-certo.apk`. Ele foi gerado apontando para a API em
`http://192.168.0.131:3000/api` (o IP deste computador na rede local). Para usar no celular:

1. Celular e computador na **mesma rede Wi-Fi**, com a API rodando (passo 3).
2. Copie o APK para o celular e instale (o Android pede para permitir "fontes desconhecidas").

Se o IP do computador for outro (veja com `hostname -I`), gere um APK novo:

```bash
cd app
flutter pub get
flutter build apk --release --dart-define=API_URL=http://SEU_IP:3000/api
# o arquivo sai em app/build/app/outputs/flutter-apk/app-release.apk
```

Para desenvolver com o emulador do Android Studio (lá o computador é `10.0.2.2`, o padrão):

```bash
cd app
flutter run
```

Requisitos do app: Flutter 3.47+ e Android SDK (vêm com o Android Studio). Confira com `flutter doctor`.

### Nas próximas vezes

As dependências e os dados já estão lá, então são só três comandos, um por terminal:

```bash
docker compose up -d              # na raiz
cd api && npm run start:dev       # terminal 2
cd web && npm run dev             # terminal 3
```

### Para desligar

- API e site: `Ctrl+C` no terminal de cada um.
- Banco: `docker compose down` na raiz. **Os dados continuam salvos.**
- Para apagar tudo e começar do zero: `docker compose down -v`. Depois, refaça os passos 2 a 4.

## Publicar na internet (HTTPS, 100% grátis)

O site e a API sobem juntos no **Render** (plano Free, HTTPS incluso). O banco fica no
**Neon** (Postgres + PostGIS) e o cache no **Upstash** (Redis). Nenhum pede cartão no plano free.

> Limite do Render Free: depois de **15 min sem acesso**, o serviço “dorme” e a próxima
> abertura demora cerca de **1 minuto**. Bom para o projeto da disciplina; não é produção
> 24h.

### A. Contas e URLs (uma vez)

1. **Neon** — [console.neon.tech](https://console.neon.tech)  
   Crie um projeto → copie a connection string (`postgresql://...?...sslmode=require`).  
   No SQL Editor do Neon, rode: `CREATE EXTENSION IF NOT EXISTS postgis;`
2. **Upstash** — [console.upstash.com](https://console.upstash.com)  
   Crie um Redis → em Connect, aba **TCP**, copie a URL `rediss://...` (com dois `s`).
3. **Render** — [dashboard.render.com](https://dashboard.render.com)  
   Entre com o GitHub e autorize o repositório `abastece-certo`.

### B. Deploy no Render

1. No Render: **New → Blueprint** → escolha `Rcardo-Sousa/abastece-certo`.  
   O arquivo [`render.yaml`](render.yaml) cria o serviço `abastece-certo`.
2. Preencha as variáveis pedidas (`sync: false`):

| Variável | Valor |
| --- | --- |
| `DATABASE_URL` | string do Neon (com `sslmode=require`) |
| `REDIS_URL` | string do Upstash (`rediss://...`) |
| `CORS_ORIGIN` | `https://abastece-certo.onrender.com` (ajuste se o nome do serviço for outro) |

3. Espere o build terminar. A URL fica `https://SEU-SERVICO.onrender.com` (cadeado HTTPS).
4. Confira: `https://SEU-SERVICO.onrender.com/api/health` deve responder `{"status":"ok",...}`.

### C. Popular os postos e preços (uma vez)

O banco na nuvem começa vazio. Na sua máquina, na pasta `api/`, use as URLs de produção:

```bash
cd api
DATABASE_URL='postgresql://...neon.tech/...?sslmode=require' \
REDIS_URL='rediss://...' \
CORS_ORIGIN='https://SEU-SERVICO.onrender.com' \
ANP_IMPORT_ENABLED=false \
  npm run stations:import

DATABASE_URL='...' REDIS_URL='...' CORS_ORIGIN='...' ANP_IMPORT_ENABLED=false \
  npm run anp:import

# opcional, para os gráficos do painel:
DATABASE_URL='...' REDIS_URL='...' CORS_ORIGIN='...' ANP_IMPORT_ENABLED=false \
  npm run anp:history
```

Com `ANP_IMPORT_ENABLED=true` no Render, a API atualiza os preços da ANP sozinha todo dia
às 06:00 (horário de Cuiabá), quando o serviço estiver acordado.

### Problemas comuns

| Sintoma | Causa e solução |
| --- | --- |
| A API falha com `password authentication failed for user "abastece"` ou o Docker diz `port is already allocated` na 5432 | Já existe um PostgreSQL na sua máquina usando a porta 5432. Escolha uma porta livre, por exemplo 5435: crie um arquivo `.env` na **raiz** do projeto com `DB_PORT=5435`; em `api/.env`, troque `localhost:5432` por `localhost:5435` no `DATABASE_URL`; rode `docker compose up -d` e reinicie a API. Para ver se uma porta está livre: `ss -ltn \| grep :5435` (sem resposta = livre) |
| `npm ci` ou `npm install` falha com `Cannot read properties of null (reading 'edgesOut')` | Bug do npm 10. Use `npx npm@11 ci` ou atualize o npm com `npm i -g npm@11` |
| Selo vermelho **API fora do ar** no site | A API não está rodando. Volte ao passo 3 e veja se o terminal dela mostra algum erro |
| Selo amarelo **API com problema** | A API está no ar, mas o banco ou o Redis não. Rode `docker compose ps` e, se precisar, `docker compose up -d` |
| O mapa abre, mas sem nenhum posto | O banco está vazio. Faça o passo 4 |
| `Port 5173 is in use` ou `EADDRINUSE :3000` | O site ou a API já está rodando em outro terminal. Use aquele, ou feche com `Ctrl+C` e rode de novo |
| A API não sobe: `does not provide an export named ...` (ex.: `keyvStorageCapability`) | O `node_modules` ficou diferente do `package-lock.json`. Na pasta `api/`, rode `npm ci` e suba de novo |
| Aparecem arquivos `.js` dentro de `api/apps`, `api/domain` ou `api/libs` | Um `npm run start:dev` antigo (de antes de mudar a estrutura) ainda está aberto. Feche com `Ctrl+C`, apague os `.js` e rode de novo. O código compilado vai só para `api/dist` |
| `http://localhost:3000` (sem `/api`) responde `Cannot GET /` | Normal no desenvolvimento: o site roda na 5173. A API só serve o site depois do `npm run build` do `web/` (é assim no Render). O `npm run dev` do site esvazia `web/dist`; rode o build de novo se for testar o site pela API |
| O site carrega, mas a localização sai errada | No computador, sem GPS, o navegador estima a posição pelo Wi-Fi ou pelo IP. Arraste o ponto azul até onde você está |
| No Render, `/api/health` falha ou o site fica em branco | Confira `DATABASE_URL` (Neon + `sslmode=require`), `REDIS_URL` (`rediss://`) e se o PostGIS foi criado no Neon. Olhe os logs do serviço no painel do Render |
| Primeira abertura no Render demora ~1 min | Normal no plano Free: o serviço dorme após 15 min parado e precisa acordar |

### Testes

```bash
cd api && npm test             # testes unitários da API
cd api && npm run test:st      # system tests: chamam a API no ar (banco local)
cd api && npm run test:it      # integração: domínio contra o banco local (Docker no ar)
cd web && npm run test:unit    # testes do site
cd app && flutter test         # testes do app (formatação, JSON, ViewModels)
cd app && flutter test integration_test -d <emulador>   # fluxo completo num emulador
```

## Scripts úteis

| Onde | Comando | O que faz |
| --- | --- | --- |
| api | `npm run start:dev` | API com recarga automática (documentação em http://localhost:3000/api) |
| api | `npm run build` / `npm run start:prod` | build e API de produção (`dist/apps/server/src/main.js`) |
| api | `npm run typecheck` / `npm run format` | checagem de tipos / Prettier |
| api | `npm test` | testes unitários (Vitest) |
| api | `npm run test:st` | system tests contra a API no ar (cada teste cria e apaga o próprio posto de teste) |
| api | `npm run test:it` | testes de integração contra o banco local (precisa do Docker no ar) |
| api | `npm run lint` | lint (oxlint) |
| api | `npm run stations:import` | importa/atualiza os postos de Cuiabá/VG do OpenStreetMap |
| api | `npm run anp:import` | importa o cadastro e os preços da ANP (o mesmo que o job diário) |
| api | `npm run anp:history -- 6` | importa o histórico mensal da ANP (1 a 24 meses) para os gráficos |
| api | `npm run migration:create -- NomeDaMudanca` | gera a migration a partir da diferença entre as entities e o banco local |
| api | `npm run migration:run` / `migration:revert` | aplica / desfaz migrations |
| web | `npm run dev` | app em modo desenvolvimento |
| web | `npm run build` | build de produção (`nuxt generate`, grava em `web/dist`) |
| web | `npm run typecheck` | checagem de tipos (vue-tsc) |
| web | `npm run test:unit` | testes (Vitest) |
| web | `npm run lint` | ESLint (regras do Nuxt) |

## Decisões

- **API no padrão do condominium-service**: uma pasta por ação HTTP (controller, DTO,
  service, module e classe de resposta), regras compartilhadas em `domain/` e banco em
  `libs/model/`. Detalhes em [api/README.md](api/README.md); documentação interativa em `/api`.
- **Migrations, nunca `synchronize`**: o schema muda só por migration versionada, gerada a
  partir das entities (`npm run migration:create`). A primeira habilita o PostGIS.
- **Entities do TypeORM, consultas PostGIS em SQL**: as entities descrevem as tabelas (e
  batem exatamente com o banco); as consultas com `ST_DWithin` e `DISTINCT ON` ficam em SQL,
  que é mais claro para isso, e as simples usam o query builder.
- **Mesma configuração na API e na CLI**: `libs/model/typeorm.config.ts` é usado pelos dois.
- **Variáveis de ambiente validadas ao subir**: a API não inicia com configuração faltando.
- **Redis fora não derruba a API**: o erro é logado e o `/api/health` responde 503.
- **Mapa do OpenStreetMap**: livre, com atribuição; volume de uso moderado (ok para o projeto).
- **Preços ligados pelo CNPJ**: o CSV de preços da ANP traz CNPJ e endereço, mas não
  coordenadas. A [API de revendedores da ANP](https://revendedoresapi.anp.gov.br/swagger/index.html)
  traz CNPJ **e** coordenadas de todos os postos em operação. O importador baixa esse
  cadastro, liga cada posto ao posto do OpenStreetMap a até 100 m (um para um, o par mais
  próximo primeiro) e cria os que não existem no mapa. Daí os preços entram direto pelo
  CNPJ. Geocodificar o endereço (Nominatim, CEP) foi testado e descartado: errava de 300 m
  a vários km.
- **O OSM dá o nome, a ANP dá o resto**: o nome fantasia ("Posto Papito") vem do OSM;
  bandeira e endereço vêm da ANP, que são os oficiais. Reimportar o OSM não sobrescreve isso.
- **Cobertura da ANP**: a pesquisa é por amostra, cerca de 36 postos por semana em
  Cuiabá/VG, de mais de 200 (mesmo somando 3 meses, só 79 de 221). Por isso os próprios
  motoristas informam preços (`source = 'driver'`); no mapa, posto sem preço recente fica
  cinza e o filtro "Só postos com preço" esconde esses.
- **Preço de motorista sem login, por enquanto**: valida combustível e faixa (R$ 2 a 15),
  limita envios por IP (`@nestjs/throttler`) e mostra a origem ("informado por motorista
  há 10 min"). Se o valor estiver mais de 20% longe da média da região, o app pede para
  conferir antes de enviar. "Continua esse valor" confirma o preço atual com um toque.
- **Média da região**: o preço mais recente de cada posto (até 15 dias) entra uma vez na
  média por combustível. O popup mostra "R$ 0,16 abaixo da média".
- **Avaliação dos postos pelos motoristas**: a ANP tem um programa de qualidade dos
  combustíveis (PMQC) com resultado por posto, mas ele não cobre Mato Grosso. Por isso a
  avaliação vem dos motoristas: 1 a 5 estrelas, sem comentários (nada para moderar).
- **Idade do preço**: a API devolve o preço mais recente de cada combustível dos últimos
  30 dias; o app esmaece os de mais de 15 dias e mostra a origem ("ANP, coleta de 25/11").
- **Job diário com lock no PostgreSQL** (`pg_try_advisory_lock`): o job e o script manual
  nunca rodam ao mesmo tempo. Uma falha da ANP é logada e não derruba a API.

- **Regras de negócio só na API**: o ranking, a comparação e as médias são calculados no
  back-end ([ranking-domain.service.ts](api/domain/ranking/ranking-domain.service.ts)); o site e o app só mostram. Assim os
  dois dão sempre o mesmo resultado.
- **Redis como cache dos cálculos**: ranking (2 min), painel e médias (5 min). Cada chave
  leva a "versão" dos preços; quando entra preço novo (motorista ou ANP), a versão sobe e o
  cache antigo deixa de valer. Sem Redis, calcula direto.
- **Mapa em cinza**: o fundo do OpenStreetMap aparece em tons de cinza para o preço ser o
  que se vê primeiro. Os marcadores são agrupados (desde o menor preço do grupo).
- **Favoritos no aparelho**: sem login, ficam no navegador (site) ou no celular (app).
- **App Flutter em MVVM por funcionalidade**: Views só desenham; ViewModels (Riverpod)
  guardam estado e regras de tela; Repositories escondem de onde vêm os dados (e são
  trocados por versões falsas nos testes); Services fazem o HTTP com Dio.

## API

| Rota | O que faz |
| --- | --- |
| `GET /api` | documentação interativa (Swagger) de todas as rotas (JSON em `/api-json`) |
| `GET /api/health` | status do banco e do Redis |
| `POST /api/stations/:id/prices` | motorista informa um preço: `{ "fuel": "gasolina", "value": 6.49 }`. Um novo envio do mesmo combustível no mesmo dia substitui o anterior. Limite: 10 envios por minuto e 100 por dia, por IP |
| `POST /api/stations/:id/ratings` | avaliação do posto: `{ "stars": 4 }` (1 a 5). Mesmo limite de envios |
| `GET /api/prices/averages` | média da região por combustível (preços de até 15 dias) |
| `GET /api/ranking?lat&lng&radius&fuel&liters&kmPerLiter` | postos pelo custo real (preço + ida e volta), com economia em relação ao mais próximo |
| `GET /api/stations/batch?ids=a,b` | postos pelos ids (favoritos) |
| `GET /api/stations/search?q=` | busca por nome, bandeira, endereço ou cidade |
| `GET /api/stations/:id/history?days=180` | todos os preços do posto no período |
| `GET /api/stations/:id/compare?fuel&radius` | posição do posto entre os vizinhos com preço |
| `GET /api/prices/history?days&city&fuel&stationId` | média semanal (menor, maior e quantos postos) |
| `GET /api/prices/drops?days&ids` | quedas de preço (último preço vs. anterior) |
| `GET /api/dashboard?days&city&fuel` | tudo do painel de uma vez |
| `GET /api/dashboard/stations?days&city&fuel&page&sort` | tabela paginada de preços por posto |
| `GET /api/stations?lat=-15.61&lng=-56.09&radius=5000` | postos no raio (metros, 100 a 20.000; padrão 5.000), do mais próximo ao mais distante, até 200, cada um com `prices: [{ fuel, value, source, collectedOn, createdAt }]` e `rating: { average, count }` |

## Variáveis de ambiente da API (`api/.env`)

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `DATABASE_URL`, `REDIS_URL` | — | banco e Redis |
| `PORT` / `CORS_ORIGIN` | `3000` / `http://localhost:5173` | porta da API e origem do app web |
| `ENABLE_SWAGGER` | `true` | documentação interativa em `/api` |
| `ANP_IMPORT_ENABLED` | `false` | `true` liga a importação diária da ANP (06:00, horário de Cuiabá) |
| `ANP_CSV_URLS` | vazio | URLs dos CSVs de preços, separadas por vírgula. Vazio: o importador procura os arquivos "últimas 4 semanas" na página de dados abertos da ANP (os nomes dos arquivos mudam, por isso não ficam fixos no código) |

## Fontes de dados (gratuitas)

- ANP — Levantamento de Preços de Combustíveis (dados abertos, CSV "últimas 4 semanas") ✅
- ANP — API de revendedores (cadastro com CNPJ e coordenadas) ✅
- OpenStreetMap / Overpass API — localização e nome dos postos (`amenity=fuel`) ✅
- Preços informados pelos próprios motoristas
