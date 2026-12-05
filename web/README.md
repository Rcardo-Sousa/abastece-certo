# Abastece Certo: site

Site do Abastece Certo: mapa de postos com preço, ranking pelo custo real, favoritos e
painel de preços de Cuiabá e Várzea Grande.

| Tecnologia | Para quê |
| --- | --- |
| **Nuxt 4** (Vue 3 + TypeScript) | framework do site, em modo SPA (`ssr: false`) |
| **Pinia** | estado das telas e estado global (stores) |
| **Tailwind CSS 4** | estilos, com as cores da marca como tokens (`bg-laterite`, `text-ink-muted`...) |
| **Leaflet** + markercluster | mapa do OpenStreetMap, com agrupamento de postos |
| **lucide-vue-next** | ícones |
| **Vitest** + `@nuxt/test-utils` | testes, no mesmo ambiente do Nuxt |
| **ESLint** (`@nuxt/eslint`) + **Prettier** | padrão de código e formatação |

Como subir o projeto inteiro (banco, API e site): [README da raiz](../README.md).

```bash
cd web
cp .env.example .env   # NUXT_PUBLIC_API_URL=http://localhost:3000/api
npm ci
npm run dev            # http://localhost:5173
```

Sem rodar a API local: `NUXT_PUBLIC_API_URL=/api` e `API_PROXY_TARGET=https://abastece-certo.onrender.com`
no `.env`. O `npm run dev` repassa `/api` para a API do Render (proxy em `nuxt.config.ts`, só no dev).

---

## 1. Organização das pastas

Tudo que é código do site fica em `app/` (padrão do Nuxt 4). A organização segue a do
projeto `condominium-ui`: **cada tela é uma pasta** com a tela, a store, a rota e os
componentes dela.

```
web/
├── app/
│   ├── app.vue                 raiz do site
│   ├── error.vue               página de erro
│   ├── router.options.ts       entrega ao Nuxt as rotas de app/routes
│   │
│   ├── pages/                  TELAS: uma pasta por tela, agrupadas por domínio
│   │   ├── station/
│   │   │   ├── station-map/            mapa (tela inicial)
│   │   │   │   ├── station-map.vue         a tela (só monta os componentes)
│   │   │   │   ├── station-map.store.ts    estado e ações da tela (Pinia)
│   │   │   │   ├── station-map.route.ts    nome, caminho e layout da rota
│   │   │   │   └── components/             pedaços desta tela (<StationMapSearch>...)
│   │   │   ├── station-detail/         detalhe do posto (painel sobre o mapa)
│   │   │   ├── station-price-report/   informar preço (painel sobre o mapa)
│   │   │   └── station-rate/           avaliar (painel sobre o mapa)
│   │   ├── ranking/ranking-list/
│   │   ├── favorite/favorite-list/
│   │   └── dashboard/dashboard-overview/
│   │
│   ├── routes/                 ROTAS: junta as rotas das telas, por domínio
│   │   ├── index.route.ts          lista final (com a tabela de todas as URLs)
│   │   ├── station/station.route.ts
│   │   └── ...
│   │
│   ├── services/               API: um arquivo por endpoint
│   │   ├── @base/                  useRequest, useGet, usePost, erro e paginação
│   │   ├── station/                stations.service.ts, station-rate.service.ts...
│   │   ├── price/  ranking/  dashboard/  health/  geocode/
│   │
│   ├── stores/                 ESTADO GLOBAL (Pinia), usado por várias telas
│   │   ├── layout/layout.store.ts           avisos (toasts) e "sem conexão"
│   │   ├── user/user-preferences.store.ts   combustível e veículo (salvos no aparelho)
│   │   ├── user/user-favorites.store.ts     favoritos (salvos no aparelho)
│   │   ├── user/user-location.store.ts      posição do motorista
│   │   └── price/price-averages.store.ts    média da região por combustível
│   │
│   ├── components/             COMPONENTES GLOBAIS <X...>, por categoria
│   │   ├── button/  card/  modal/  page/  select/  chart/  table/  alert/ ...
│   │
│   ├── composables/            lógica reutilizável: useShow, usePaginated, useForm, useParams
│   ├── layouts/                LayoutDefault.vue (+ components/: cabeçalho, menu, avisos)
│   ├── utils/                  funções puras: formatar preço/data/distância, go(), mensagens
│   ├── enums/                  valores fixos da API (FuelEnum, PriceSourceEnum...)
│   ├── constants/              rótulos e números do produto (FUEL_LABELS, STALE_AFTER_DAYS...)
│   ├── types/                  tipos do front (LatLng, MapView, ChartPoint...)
│   └── assets/                 CSS (Tailwind) e fontes
│
├── public/                     favicon e ícones
├── test/                       testes (utils, services, stores, telas)
├── nuxt.config.ts              configuração (comentada)
└── vitest.config.ts
```

## 2. Caminho de um dado: tela → store → service → API

```
  Tela (.vue)  ──chama ação──▶  Store (.store.ts)  ──chama──▶  Service (.service.ts)  ──HTTP──▶  API NestJS
      ▲                              │                              │
      └──────── lê o estado ◀────────┘                     useGet / usePost (services/@base)
```

Exemplo real, o ranking:

1. **Tela** `pages/ranking/ranking-list/ranking-list.vue` chama `store.find()` ao abrir.
   Quando o motorista troca o combustível, `<XSelectFuel @change="store.find()">` chama de novo.
2. **Store** `ranking-list.store.ts` monta o payload (posição, raio, combustível, veículo) e
   usa `useShow`, que cuida de `isLoading`, `error` e de cancelar a busca anterior.
3. **Service** `services/ranking/ranking.service.ts` diz o caminho e o formato:
   ```ts
   export class RankingPayload { lat!: number; lng!: number; radius!: number; fuel!: FuelEnum; ... }
   export class RankingResponse { params!: ...; reference!: ...; items!: RankingItem[] }

   export async function rankingService(payload: RankingPayload, options?: RequestOptions) {
     return useGet<RankingResponse>('ranking', payload, options)
   }
   ```
4. **`useGet`** (`services/@base`) faz o `GET /api/ranking?...` com o `$fetch` do Nuxt e
   devolve `{ data }`. Se der erro, lança `BaseResponseError` com o status e a mensagem da API.

A tela nunca chama a API direto, e o service nunca guarda estado: cada camada tem um papel só.

## 3. Os padrões, um por um

### Telas (`pages/`)

Cada tela tem quatro peças com o mesmo nome:

| Arquivo | Papel |
| --- | --- |
| `ranking-list.vue` | monta a tela com componentes; chama `store.init()` / `store.find()` |
| `ranking-list.store.ts` | estado da tela (filtros, dados, carregando, erro) e ações (`find`, `goStation`) |
| `ranking-list.route.ts` | nome da rota, caminho (`/ranking`), layout e menu ativo |
| `components/ranking-list-*.vue` | pedaços da tela, que leem a mesma store |

Ações que navegam começam com `go` (`goStation`, `goClose`, `goPriceReport`) e usam o
atalho `go('nome-da-rota', params)`, como no condominium-ui.

### Rotas (`*.route.ts` + `routes/`)

As rotas são **declaradas à mão**, não saem dos nomes dos arquivos:

```ts
// pages/ranking/ranking-list/ranking-list.route.ts
const routes = [
  { name: 'ranking-list', path: '/ranking', component: () => import('./ranking-list.vue'), meta: { nav: 'ranking' } },
]
export const rankingListRoute = useLayoutRoute(routes, 'LayoutDefault')
```

`useLayoutRoute` põe as telas dentro do layout. `routes/index.route.ts` junta tudo e
`router.options.ts` entrega ao Nuxt. Assim cada URL tem um nome fixo, e a pasta da tela
pode ter `store`, `route` e `components` sem virar rota por engano.

**Rotas-modal.** O layout tem dois `<RouterView>`: o da tela e o `name="modal"`. Uma rota pode
preencher os dois:

```ts
// pages/station/station-detail/station-detail.route.ts
{ name: 'station-detail', path: '/posto/:stationId',
  components: { default: StationMap, modal: () => import('./station-detail.vue') } }
```

O mapa continua montado por baixo e o painel do posto abre por cima. Por isso
`/posto/<id>` é um link que dá para compartilhar, e o botão "voltar" do navegador fecha o painel.
Informar preço (`/posto/:id/informar-preco`) e avaliar (`/posto/:id/avaliar`) seguem o mesmo padrão.

### Services (`services/`)

- **Um arquivo por endpoint** da API, com o nome do endpoint: `GET /stations/:id/history` →
  `station/station-history.service.ts`.
- Cada um tem a classe **`...Payload`** (o que a API espera), a **`...Response`** (o que ela
  devolve) e a função **`...Service`**. Os campos são os mesmos dos DTOs e das classes de
  resposta da API (ex.: `api/apps/station/src/station-history/`), então o front e a API falam a
  mesma língua. A lista completa está no Swagger da API, em `/api`.
- O formato do posto, usado por vários endpoints, está em `station/station.model.ts`.

### Requisições (`services/@base`)

| Arquivo | O que faz |
| --- | --- |
| `use-request.ts` | base de tudo: endereço da API, query (GET) ou corpo JSON (POST), cancelamento, erro |
| `use-get.ts` / `use-post.ts` | atalhos por método HTTP |
| `base-response-error.ts` | erro padronizado: `status` + `message` (status 0 = sem conexão) |
| `base-payload-paginated.ts` / `base-response-paginated.ts` | formato das listas paginadas |

O endereço da API vem de `runtimeConfig.public.apiUrl` (variável `NUXT_PUBLIC_API_URL`).

### Stores (`stores/` e `*.store.ts`)

- **Store da tela** (ao lado da tela): o que só aquela tela usa.
- **Store global** (`stores/`): o que várias telas compartilham. Ex.: o combustível escolhido
  vale para mapa, ranking, favoritos e painel, por isso fica em `user-preferences.store.ts`.
- Preferências e favoritos ficam salvos no aparelho com `usePersistedRef` (localStorage),
  porque o site não tem login.

### Composables de requisição (`composables/request`)

| Composable | Uso |
| --- | --- |
| `useShow({ findService, getPayload })` | buscar um recurso: `data`, `isLoading`, `error`, `find()`. Uma busca nova cancela a anterior |
| `usePaginated({ findService, getPayload })` | lista paginada no servidor: soma `page`, `totalPages`, `goPage()` |
| `useForm({ confirmService, getDefault })` | formulário que envia: `form`, `isLoading`, `error`, `confirm()` |

Com eles, as stores não repetem `try/catch`, `loading = true/false` e tratamento de erro.

### Componentes globais (`components/`)

Arquivo `components/<categoria>/<categoria>-<nome>.vue` vira `<X<Categoria><Nome>>`:

| Componente | Para quê |
| --- | --- |
| `<XButton>` | botão, link interno (`to`) ou externo (`href`), com variantes |
| `<XPageContainer>` `<XPageHeader>` `<XPageEmpty>` | esqueleto de toda tela de conteúdo |
| `<XCard>` | bloco com título (seção acessível) |
| `<XModal>` `<XModalHeader>` `<XModalBody>` | painel das rotas-modal (folha no celular, lateral no computador) |
| `<XSelectFuel>` `<XSegmentedControl>` `<XChipToggle>` `<XSelectStation>` | filtros |
| `<XChartPriceHistory>` `<XChartFuelRange>` `<XChartMeter>` | gráficos (SVG próprio, com tabela acessível) |
| `<XTablePaginate>` `<XAlert>` `<XMessageToast>` | paginação, avisos e mensagens flutuantes |

Componentes de uma tela só ficam em `pages/.../components/` e usam o nome da tela como
prefixo (`<StationDetailPrices>`).

### O que é importado automaticamente

| Automático (sem `import`) | Com `import` explícito |
| --- | --- |
| APIs do Vue e do Nuxt (`ref`, `computed`, `useRoute`...) | **services** (de onde vem o dado) |
| `composables/`, `utils/`, `enums/`, `constants/` | **stores** (de onde vem o estado) |
| `useGet`, `usePost` (`services/@base`) | `defineStore` (de `pinia`) |
| componentes `<X...>` e de tela | tipos (`import type`) |

A regra: o que é ferramenta vem sozinho; o que diz **de onde vêm os dados** é importado.

### Nomes

| O quê | Padrão | Exemplo |
| --- | --- | --- |
| pasta da tela | `<domínio>/<domínio>-<tela>` | `station/station-detail` |
| rota | mesmo nome da pasta | `'station-detail'` |
| store | `use<NomeDaTela>Store` | `useStationDetailStore` |
| service | `<endpoint>.service.ts` → `<endpoint>Service` | `station-rate.service.ts` → `stationRateService` |
| payload / response | `<Endpoint>Payload` / `<Endpoint>Response` | `StationRatePayload` |
| enum | `<nome>.enum.ts` → `<Nome>Enum` | `fuel.enum.ts` → `FuelEnum` |
| constante | `MAIÚSCULAS` | `STALE_AFTER_DAYS` |

## 4. Como criar uma tela nova

Exemplo: uma tela "Sobre" em `/sobre`.

1. Crie `app/pages/about/about-info/` com:
   - `about-info.vue` (a tela, usando `<XPageContainer>` e `<XPageHeader>`);
   - `about-info.route.ts`:
     ```ts
     const routes = [{ name: 'about-info', path: '/sobre', component: () => import('./about-info.vue') }]
     export const aboutInfoRoute = useLayoutRoute(routes, 'LayoutDefault')
     ```
   - `about-info.store.ts`, se a tela tiver dados ou ações.
2. Crie `app/routes/about/about.route.ts` exportando `[aboutInfoRoute]` e inclua em
   `routes/index.route.ts` (antes do `notFoundRoute`).
3. Se a tela chamar um endpoint novo, crie o service em `app/services/<domínio>/`.
4. Para aparecer no menu, adicione em `constants/navigation.constants.ts`.

## 5. Estilo e identidade visual

As cores, a fonte (Barlow) e o raio dos cartões estão em `app/assets/css/theme.css` como
tokens do Tailwind 4. As regras de marca e de componentes estão no [DESIGN.md](../DESIGN.md).

| Arquivo | Conteúdo |
| --- | --- |
| `main.css` | ponto de entrada (importa os outros) |
| `fonts.css` | fontes locais |
| `theme.css` | tokens: `laterite`, `gold`, `buriti`, `ink`, `ground`... |
| `base.css` | html/body, foco visível, números tabulares (`.num`) |
| `map.css` | marcadores de preço, agrupamentos e anéis do mapa |

## 6. Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | site em desenvolvimento (http://localhost:5173) |
| `npm run build` | build de produção (`nuxt generate`): arquivos estáticos em `dist/`, servidos pela API |
| `cd ../api && npm run build && npm run start:prod` | testa o build de produção: a API serve `web/dist` em http://localhost:3000 (como no Render) |
| `npm run typecheck` | checagem de tipos (vue-tsc) |
| `npm run test:unit` | testes |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

Os testes (`test/`) rodam no ambiente do Nuxt. As chamadas à API são respondidas por
`test/helpers/mock-api.ts`, então nenhum teste depende do servidor no ar.

## 7. O que veio do condominium-ui e o que mudou

| Do condominium-ui | Aqui |
| --- | --- |
| Tela = `.vue` + `.store.ts` + `.route.ts` + `components/` | igual |
| Rotas declaradas em `routes/` com `useLayoutRoute` | igual |
| Rotas-modal (`components: { default, modal }`) | igual: detalhe do posto, informar preço, avaliar |
| Services com `Payload` / `Response` e `useGet` / `usePost` | igual |
| `useShow`, `usePaginated`, `useForm2`, `useParams`, `go()` | `useShow`, `usePaginated`, `useForm`, `useParams`, `go()` (escritos aqui, enxutos) |
| Stores globais em `stores/<domínio>/` | igual |
| Componentes globais com prefixo `X` | igual |
| `showSuccess` / `showFail` | igual (`utils/message.ts` + `<XMessageToast>`) |
| Nuxt 3, pastas na raiz | **Nuxt 4**, tudo em `app/` |
| axios | **`$fetch`** do Nuxt (sem biblioteca extra) |
| Element Plus + Tailwind 3 + SCSS | **componentes próprios + Tailwind 4** (sem biblioteca de UI) |
| ECharts | gráficos em SVG próprio, com tabela para leitor de tela |
| i18n para rótulos de enum | `constants/` com os rótulos em português |
