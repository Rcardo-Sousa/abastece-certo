import type { RouteMeta } from 'vue-router'
import { BarChart3, Map, Star, Trophy, type LucideIcon } from 'lucide-vue-next'

export interface NavItem {
  /** Nome da rota de destino. */
  to: string
  /** Área do menu: cada rota diz a sua em `meta.nav` (ex.: o detalhe do posto é da área "map"). */
  nav: NonNullable<RouteMeta['nav']>
  label: string
  icon: LucideIcon
}

/** As quatro áreas do site, na mesma ordem no topo (computador) e embaixo (celular). */
export const NAV_ITEMS: NavItem[] = [
  { to: 'station-map', nav: 'map', label: 'Mapa', icon: Map },
  { to: 'ranking-list', nav: 'ranking', label: 'Ranking', icon: Trophy },
  { to: 'favorite-list', nav: 'favorites', label: 'Favoritos', icon: Star },
  { to: 'dashboard-overview', nav: 'dashboard', label: 'Painel', icon: BarChart3 },
]
