import { defineVitestConfig } from '@nuxt/test-utils/config'

/**
 * Testes com o ambiente do Nuxt (`environment: 'nuxt'`): auto-imports, Pinia e
 * roteador funcionam igual ao site. Rodar: `npm run test:unit`.
 */
export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    include: ['test/**/*.spec.ts'],
    environmentOptions: {
      nuxt: {
        domEnvironment: 'happy-dom',
        // Nos testes a API é `/api` e as rotas são respondidas por `mockApi` (test/helpers).
        overrides: { runtimeConfig: { public: { apiUrl: '/api' } } },
      },
    },
  },
})
