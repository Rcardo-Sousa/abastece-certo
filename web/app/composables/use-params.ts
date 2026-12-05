/**
 * Parâmetros da rota atual (`:stationId`...) como um computed tipado.
 * Ex.: `const params = useParams<{ stationId: string }>()` → `params.value.stationId`.
 *
 * Lê `router.currentRoute` (e não `useRoute()`): nas stores o `useRoute()` do Nuxt só
 * muda depois que a tela nova termina de renderizar, e a store precisa do id antes.
 */
export function useParams<T extends Record<string, string | undefined>>() {
  const router = useRouter()
  return computed(() => router.currentRoute.value.params as unknown as T)
}
