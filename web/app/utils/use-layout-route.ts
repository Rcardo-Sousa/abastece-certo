import type { RouteRecordRaw } from 'vue-router'

/** Layouts disponíveis para as rotas (arquivos em app/layouts). */
const LAYOUTS = {
  LayoutDefault: () => import('~/layouts/LayoutDefault.vue'),
}

export type LayoutName = keyof typeof LAYOUTS

/**
 * Coloca um grupo de rotas dentro de um layout: o layout vira a rota "pai"
 * e cada tela é renderizada no `<RouterView>` dele (e no `<RouterView name="modal">`,
 * quando a rota tiver um componente `modal`). Mesmo padrão do condominium-ui.
 */
export function useLayoutRoute(routes: RouteRecordRaw[], layout: LayoutName): RouteRecordRaw {
  return {
    path: '/',
    component: LAYOUTS[layout],
    children: routes,
  }
}
