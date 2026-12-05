---
name: abastece-st-tests
description: >-
  Cria e roda os system tests da API do Abastece Certo (Vitest, *.st.spec.ts) contra a API local
  no ar. Use ao cobrir uma ação HTTP nova ou alterada, ao escrever helpers em
  test/system-test/@api, ou quando falarem em system test, st, test:st ou *.st.spec.ts.
---

# System tests (Abastece Certo)

Chamam a **API no ar** por HTTP. Não são testes unitários.

## Pré-requisitos

1. `docker compose up -d` na raiz (Postgres e Redis locais).
2. API no ar com o banco local, fora de produção (o sandbox só existe com `NODE_ENV` diferente de `production`).
3. Endereço padrão `http://localhost:3000/api`; outro com `ST_API_URL`. O `config.ts` recusa qualquer host que não seja local.

## Rodar

```bash
npm run test:st                       # todos
npm run test:st -- station-rate       # filtro por pasta ou arquivo
```

Os POST de motorista têm limite de 10 por minuto por rota: rodar a suíte várias vezes seguidas pode dar 429. Espere um minuto.

## Arquivos

```
test/system-test/
├── @api/<módulo>/api-<módulo>-<ação>.ts      # um helper por ação
├── @utils/use-get.ts | use-post.ts | expect-api-error.ts
├── config.ts
└── <módulo>/<módulo>-<ação>/
    ├── <módulo>-<ação>.st.spec.ts            # só o sucesso
    └── <módulo>-<ação>@<caso>.st.spec.ts     # um erro de regra por arquivo
```

## 1. Helper

Tipado com o DTO e a resposta da própria API (`import type`, sem carregar os decorators):

```ts
import type { StationRate } from '#apps/station/src/station-rate/station-rate.js';
import type { StationRateDto } from '#apps/station/src/station-rate/station-rate.dto.js';
import { usePost } from '../../@utils/use-post.js';

export function apiStationRate(stationId: string, payload: StationRateDto) {
    return usePost<StationRate>(`stations/${stationId}/ratings`, payload);
}
```

GET usa `useGet(path, query)`; POST usa `usePost(path, body)`. Nome: `api` + módulo + ação em PascalCase.

## 2. Spec de sucesso

```ts
describe('station > StationRate', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | avalia com 5 estrelas | espera média 5', async () => {
        expect(await apiStationRate(xContext.stationId, { stars: 5 })).toEqual({ average: 5, count: 1 });
    });
});
```

- `describe`: `'<módulo> > <NomeDaClasse>'` (erro: `'<módulo> > <NomeDaClasse>@<Caso>'`).
- Título: `'<Papel> | <ação> | <espera>'`, em português (Motorista, Visitante, Job, Render).
- Teste que grava dado cria o próprio posto pelo sandbox e o apaga no `afterAll`. Nunca grave em posto real.
- Um resultado por `it`: sem `if` de sucesso com `else` de erro.
- Assertivas que aguentam outros testes rodando ao mesmo tempo: procure pelo id do seu posto.

## 3. Spec de erro

```ts
const error = await expectApiError(() => apiStationHistory('00000000-0000-4000-8000-000000000000'));
expect(error.response.status).toBe(404);
expect(error.response.data.code).toBe('StationHistoryService.STATION_NOT_FOUND');
```

Erro de validação: `code` é `VALIDATION_ERROR` e `message` é o primeiro problema, em português.
