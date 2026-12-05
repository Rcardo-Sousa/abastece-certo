const routes = [
  {
    name: 'ranking-list',
    path: '/ranking',
    component: () => import('./ranking-list.vue'),
    meta: { nav: 'ranking' as const },
  },
]

export const rankingListRoute = useLayoutRoute(routes, 'LayoutDefault')
