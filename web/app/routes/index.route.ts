import { dashboardRoute } from './dashboard/dashboard.route'
import { favoriteRoute } from './favorite/favorite.route'
import { notFoundRoute } from './not-found.route'
import { rankingRoute } from './ranking/ranking.route'
import { stationRoute } from './station/station.route'

/**
 * Todas as rotas do site (lidas em app/router.options.ts).
 * Cada domínio junta as rotas das suas telas; cada tela declara a sua no `*.route.ts`.
 *
 *   /                               mapa                       station-map
 *   /posto/:stationId               mapa + detalhe do posto    station-detail
 *   /posto/:stationId/informar-preco  mapa + informar preço    station-price-report
 *   /posto/:stationId/avaliar       mapa + avaliar             station-rate
 *   /ranking                        ranking pelo custo real    ranking-list
 *   /favoritos                      postos salvos              favorite-list
 *   /painel                         painel de preços           dashboard-overview
 */
export const indexRoutes = [...stationRoute, ...rankingRoute, ...favoriteRoute, ...dashboardRoute, notFoundRoute]
