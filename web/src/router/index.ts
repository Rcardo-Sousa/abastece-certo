import { createRouter, createWebHistory } from 'vue-router'

import MapView from '../views/MapView.vue'

/** O mapa carrega junto; as outras telas só quando abertas (lazy loading). */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'map', component: MapView, meta: { title: 'Mapa' } },
    {
      path: '/ranking',
      name: 'ranking',
      component: () => import('../views/RankingView.vue'),
      meta: { title: 'Ranking' },
    },
    {
      path: '/favoritos',
      name: 'favorites',
      component: () => import('../views/FavoritesView.vue'),
      meta: { title: 'Favoritos' },
    },
    {
      path: '/painel',
      name: 'dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: { title: 'Painel' },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : null
  document.title = title && to.name !== 'map' ? `${title} · Abastece Certo` : 'Abastece Certo'
})

export default router
