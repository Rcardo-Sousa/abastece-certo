import page from './station-map.vue'

/** O mapa é a tela inicial; carrega junto com o site (as outras telas só quando abertas). */
const routes = [
  {
    name: 'station-map',
    path: '/',
    components: { default: page },
    meta: { nav: 'map' as const },
  },
]

export const stationMapRoute = useLayoutRoute(routes, 'LayoutDefault')
