import page from '../station-map/station-map.vue'

const routes = [
  {
    name: 'station-price-report',
    path: '/posto/:stationId/informar-preco',
    components: {
      default: page,
      modal: () => import('./station-price-report.vue'),
    },
    meta: { nav: 'map' as const },
  },
]

export const stationPriceReportRoute = useLayoutRoute(routes, 'LayoutDefault')
