---
name: abastece-migrations
description: >-
  Muda o esquema do banco da API do Abastece Certo: altera a entity em libs/model/entities e gera a
  migration com npm run migration:create a partir da diferença com o banco local. Use ao criar ou
  alterar tabela, coluna, índice ou constraint, ou quando falarem em migration ou TypeORM.
---

# Migrations (Abastece Certo)

O esquema sai das entities (`synchronize: false`). Não escreva `CREATE`/`ALTER` à mão e não chame o CLI do TypeORM direto.

## Passo a passo

1. Suba o banco local (`docker compose up -d` na raiz) e garanta as migrations atuais aplicadas (`npm run migration:run`).
2. Altere ou crie a entity em `libs/model/entities/`. Entity nova entra em `libs/model/entities.ts`
   (`ENTITIES`) e ganha um repository em `libs/model/repositories/` registrado em `libs/model/repositories.ts`.
3. Gere, comparando com o banco **local** (o script recusa outro):

   ```bash
   DATABASE_URL=postgres://abastece:abastece@localhost:5432/abastece_certo npm run migration:create -- PascalCaseName
   ```

   O script compila, gera `libs/model/migrations/{timestamp}-{Name}.ts`, marca `// @generated-by migration:create`
   e registra a classe em `libs/model/migrations.ts`. Sem diferença, imprime "No changes" e não cria nada.
4. Revise o SQL. Edite o arquivo gerado só para:
   - backfill (`UPDATE`/`INSERT`) no `up()`, desfeito no `down()`;
   - SQL que o TypeORM não infere (índice parcial, `DESC`, extensão do Postgres).
5. `npm run migration:run` (e `npm run migration:revert` só se pedirem). A API também aplica as pendentes ao subir.

## Cuidados deste banco

- Colunas em snake_case: use `name: 'collected_on'` na entity.
- Localização é `geography(Point, 4326)` (PostGIS) com índice GIST.
- Nomes de constraints e índices são fixos nas entities (`@Unique('stations_cnpj_key', ...)`,
  `@Check('prices_value_check', ...)`, `foreignKeyConstraintName`) para o diff não recriar o que já existe.
- O índice `prices_latest_idx` (`collected_on DESC`) tem `synchronize: false`: o TypeORM não mexe nele.
- Produção (Neon) recebe as migrations quando a API sobe no Render. Nunca gere migration contra o banco de produção.
