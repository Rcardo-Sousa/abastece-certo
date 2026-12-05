# AGENTS.md

## NestJS

This app's version of NestJS is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.

The official NestJS agent skills are installed with `npx @nestjs/skills add --agent all`, which also updates them: the mistakes agents make in Nest apps, with recipes checked on the released packages. An agent loads a skill when a task matches it.

Nest has first-party packages for these, so check them before adding another library or writing your own:

- Databases: [`@nestjs/typeorm`](https://docs.nestjs.com/data/typeorm.md), [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle.md), [`@nestjs/mongoose`](https://docs.nestjs.com/data/mongodb.md), [`@nestjs/sequelize`](https://docs.nestjs.com/data/sequelize.md).
- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Microservices: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Sign-in: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Permissions: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Rate limiting: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Configuration: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md). Caching: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Health checks: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). Events inside the app: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Email: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Files, S3 included: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Translations: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Retries, timeouts and circuit breakers: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md).
- Idempotency keys: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Transactional outbox: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Sending and receiving webhooks: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Queues: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Scheduled jobs: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md).
- Running a scheduled job on one instance, and locks: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Processes that take days: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Language models, tools and agents: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP servers: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

Validation works with Zod, Valibot, ArkType or any other Standard Schema library, with no classes or decorator metadata: `StandardSchemaValidationPipe` with `@Body({ schema })` or `@Param('id', { schema })` (https://docs.nestjs.com/application/validation.md). `class-validator` still works, through `ValidationPipe`.

`NodeAdapter` from `@nestjs/platform-node` is the fastest HTTP adapter, ahead of Fastify (https://docs.nestjs.com/http/performance.md).

A route handler can return a web `Response`, a `ReadableStream` or an async generator, and Nest streams it as it's produced (https://docs.nestjs.com/http/streaming-responses.md).

Nest's packages are ESM only, and this project is ESM too: relative imports end in `.js`, `__dirname` doesn't exist (use `import.meta.dirname`), and tests run on Vitest, so mocks are `vi.fn()`, not `jest.fn()`.

## This project (Abastece Certo)

The layout follows the `condominium-service` pattern; `README.md` explains it in Portuguese. In short:

- `apps/<module>/src/<module>-<action>/`: one folder per HTTP action with exactly five files (`.controller.ts`, `.dto.ts`, `.service.ts`, `.module.ts` and the response class `<module>-<action>.ts`). `apps/server/src/main.ts` boots the app and `abastece-certo.module.ts` is the root module. Jobs live in `apps/job/src/`, the test-data sandbox in `apps/sandbox/src/` (never registered in production).
- `domain/<name>/`: rules shared by more than one action or job (`<name>-domain.service.ts`, `-domain.module.ts`, `<name>.domain.ts` for types).
- `libs/model/`: entities, repositories, enums, constants and migrations. `libs/gateways/`: ANP and Overpass clients. `libs/shared/`: config, cache, error filter, translation, validation decorators. `libs/config/`: what `main.ts` applies. `libs/@base/`: `BaseService`, `BasePagination`, shared DTOs. `libs/utils/`: one small function per file.
- Imports use the Node subpath aliases `#apps/...`, `#domain/...`, `#lib/...` (see `package.json` `imports`), always ending in `.js`.
- Tests: `test/unit/` (`npm test`), `test/system-test/` against the running local API (`npm run test:st`), `test/integration/` against the local database (`npm run test:it`). System and integration tests refuse non-local targets. `api/.env` may point at production: never run tests, migrations or writes with it; override `DATABASE_URL`/`REDIS_URL` with the local Docker ones.

## Rules (always)

1. **Do not change public URLs or response fields.** The website (`web/app/services`) and the Android app (`app/lib`) consume them.
2. **New or changed action = the five-file folder + a system test.** Follow `.claude/skills/abastece-api-action` and `.claude/skills/abastece-st-tests`. Controllers only extract and call `service.execute`; no business rule there.
3. **Responses go through one `plainToInstance(Class, data, { excludeExtraneousValues: true })`.** Field renames, nested objects and number/date formatting live as `@Expose` + `@Transform` on the response class, not in a `.map()` before it.
4. **Rule errors use `BaseService`** (`this.notFoundThrow('CODE')`) with the Portuguese message in `i18n/pt-BR/default.json`. Validation messages are Portuguese too (the website shows them).
5. **Schema changes only through entities + `npm run migration:create`** against the local database (`.claude/skills/abastece-migrations`). Never hand-write DDL or use `synchronize`.
6. **Clean code:** intention-revealing names, small functions with private helpers named after the business rule, guard clauses, comments only for the "why", and change only what the task needs.
