import tailwindcss from '@tailwindcss/vite'

/**
 * Só no `npm run dev`: repassa `/api` para outra API (ex.: a do Render), sem rodar o back local.
 * O navegador chama o próprio localhost:5173, então não esbarra no CORS da API.
 * Uso no `.env`: API_PROXY_TARGET=https://abastece-certo.onrender.com e NUXT_PUBLIC_API_URL=/api
 */
const apiProxyTarget = process.env.API_PROXY_TARGET

/**
 * Abastece Certo — site (Nuxt 4, SPA).
 *
 * - `ssr: false`: o site roda todo no navegador (mapa Leaflet, localização, localStorage).
 * - `nuxt generate` grava os arquivos estáticos em `dist/`, que a API NestJS serve em produção.
 * - As rotas são declaradas à mão em `app/routes` (veja `app/router.options.ts`).
 */
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  ssr: false,
  devtools: { enabled: true },

  modules: ['@pinia/nuxt', '@nuxt/eslint', '@nuxt/test-utils/module'],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['leaflet', 'leaflet.markercluster', 'lucide-vue-next'],
    },
  },

  devServer: {
    // A API libera CORS para http://localhost:5173 (variável CORS_ORIGIN).
    port: 5173,
  },

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Abastece Certo',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0, viewport-fit=cover' },
        { name: 'theme-color', content: '#A3361E' },
        {
          name: 'description',
          content:
            'O combustível mais barato perto de você em Cuiabá e Várzea Grande, com a fonte e a data de cada preço.',
        },
      ],
      link: [
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'icon', href: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },

  /**
   * As telas ficam em `app/pages/<domínio>/<tela>/` junto da store, da rota e dos
   * componentes dela. As rotas NÃO saem dos nomes dos arquivos: são declaradas nos
   * `*.route.ts` e reunidas em `app/routes` (veja `app/router.options.ts`).
   * Por isso o scanner de páginas do Nuxt não procura nada (padrão que não casa com arquivo algum).
   */
  pages: {
    enabled: true,
    pattern: ['**/*.nuxt-page.vue'],
  },

  /**
   * Componentes globais: `app/components/<categoria>/<categoria>-<nome>.vue` vira `<X...>`
   * (ex.: `button/button.vue` → `<XButton>`). Componentes de uma tela ficam em
   * `pages/.../components/` e são registrados pelo nome do arquivo (ex.: `<StationMapSearch>`).
   */
  components: [
    { path: '~/components', prefix: 'X', pathPrefix: false },
    { path: '~/pages', pattern: '**/components/**', pathPrefix: false },
  ],

  /**
   * Importados automaticamente (sem `import`): APIs do Vue/Nuxt/Pinia, composables,
   * utils, enums, constants e os helpers de requisição (`useGet`, `usePost`...).
   * Services e stores são importados explicitamente, para ficar claro de onde vem cada dado.
   */
  imports: {
    dirs: ['composables/**', 'utils/**', 'enums', 'constants', 'services/@base'],
  },

  runtimeConfig: {
    public: {
      /** Endereço da API. Em produção o site e a API estão no mesmo host: NUXT_PUBLIC_API_URL=/api */
      apiUrl: 'http://localhost:3000/api',
    },
  },

  nitro: {
    output: { publicDir: 'dist' },
    devProxy: apiProxyTarget ? { '/api': { target: `${apiProxyTarget}/api`, changeOrigin: true } } : {},
  },

  typescript: {
    tsConfig: {
      compilerOptions: { noUncheckedIndexedAccess: true },
    },
  },
})
