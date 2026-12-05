/** Endereço que não existe: volta para o mapa. */
export const notFoundRoute = {
  path: '/:pathMatch(.*)*',
  redirect: { name: 'station-map' },
}
