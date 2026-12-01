import { BarChart3, Map, Star, Trophy, type LucideIcon } from 'lucide-vue-next'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

/** As quatro áreas do app, na mesma ordem no topo (desktop) e embaixo (celular). */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Mapa', icon: Map },
  { to: '/ranking', label: 'Ranking', icon: Trophy },
  { to: '/favoritos', label: 'Favoritos', icon: Star },
  { to: '/painel', label: 'Painel', icon: BarChart3 },
]
