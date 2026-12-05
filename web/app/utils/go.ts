import type { LocationQueryRaw, RouteParamsRaw } from 'vue-router'

/**
 * Navega pelo NOME da rota (definido nos arquivos `*.route.ts`).
 * Ex.: `go('station-detail', { stationId })`. Mesmo atalho do condominium-ui.
 */
export function go(name: string, params?: RouteParamsRaw, query?: LocationQueryRaw) {
  return navigateTo({ name, params, query })
}
