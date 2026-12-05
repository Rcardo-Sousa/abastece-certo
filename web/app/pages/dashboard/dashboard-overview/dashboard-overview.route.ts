const routes = [
  {
    name: 'dashboard-overview',
    path: '/painel',
    component: () => import('./dashboard-overview.vue'),
    meta: { nav: 'dashboard' as const },
  },
]

export const dashboardOverviewRoute = useLayoutRoute(routes, 'LayoutDefault')
