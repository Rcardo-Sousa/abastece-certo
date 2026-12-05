import type { RouterConfig } from 'nuxt/schema'
import { indexRoutes } from '~/routes/index.route'

/**
 * As rotas do site são declaradas à mão (app/routes), e não pelos nomes dos arquivos:
 * cada tela tem o seu `*.route.ts` com nome, caminho, layout e painéis (modal).
 */
export default {
  routes: () => indexRoutes,
} satisfies RouterConfig
