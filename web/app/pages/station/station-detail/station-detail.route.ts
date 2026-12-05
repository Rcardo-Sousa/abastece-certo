import page from '../station-map/station-map.vue'

/**
 * Rota-modal: o mapa continua como tela (`default`) e o detalhe abre por cima (`modal`).
 * A URL `/posto/:stationId` pode ser compartilhada.
 */
const routes = [
  {
    name: 'station-detail',
    path: '/posto/:stationId',
    components: {
      default: page,
      modal: () => import('./station-detail.vue'),
    },
    meta: { nav: 'map' as const },
  },
]

export const stationDetailRoute = useLayoutRoute(routes, 'LayoutDefault')
