import { acceptHMRUpdate, defineStore } from 'pinia'
import { rankingService } from '~/services/ranking/ranking.service'
import useUserLocationStore from '~/stores/user/user-location.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Ranking pelo custo real: abastecimento + ida e volta até o posto (regras na API). */
const useRankingListStore = defineStore('useRankingListStore', () => {
  const preferences = useUserPreferencesStore()
  const location = useUserLocationStore()

  const filters = ref({ radius: RANKING_DEFAULT_RADIUS_METERS })
  const showAll = ref(false)

  const ranking = useShow({
    findService: rankingService,
    getPayload: () => ({
      ...location.reference,
      radius: filters.value.radius,
      fuel: preferences.fuel,
      liters: preferences.vehicle.liters,
      kmPerLiter: preferences.vehicle.kmPerLiter,
    }),
    errorMessage: 'Não foi possível calcular o ranking.',
  })

  const items = computed(() => ranking.data.value?.items ?? [])
  const visibleItems = computed(() => (showAll.value ? items.value : items.value.slice(0, RANKING_INITIAL_ITEMS)))
  const hasMore = computed(() => !showAll.value && items.value.length > RANKING_INITIAL_ITEMS)

  /** Busca de novo (filtro, combustível ou veículo mudou). Espera o motorista parar de mexer. */
  const find = debounce(() => ranking.find(), 250)

  async function goLocate() {
    if (await location.locate()) find()
  }

  function goStation(stationId: string) {
    return go('station-detail', { stationId })
  }

  return {
    filters,
    showAll,
    items,
    visibleItems,
    hasMore,
    data: computed(() => ranking.data.value),
    isLoading: computed(() => ranking.isLoading.value),
    error: computed(() => ranking.error.value),
    find,
    goLocate,
    goStation,
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useRankingListStore, import.meta.hot))

export default useRankingListStore
