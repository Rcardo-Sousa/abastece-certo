import page from '../station-map/station-map.vue'

const routes = [
  {
    name: 'station-rate',
    path: '/posto/:stationId/avaliar',
    components: {
      default: page,
      modal: () => import('./station-rate.vue'),
    },
    meta: { nav: 'map' as const },
  },
]

export const stationRateRoute = useLayoutRoute(routes, 'LayoutDefault')
