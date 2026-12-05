const routes = [
  {
    name: 'favorite-list',
    path: '/favoritos',
    component: () => import('./favorite-list.vue'),
    meta: { nav: 'favorites' as const },
  },
]

export const favoriteListRoute = useLayoutRoute(routes, 'LayoutDefault')
