import { acceptHMRUpdate, defineStore } from 'pinia'
import { priceDropsService } from '~/services/price/price-drops.service'
import type { Station } from '~/services/station/station.model'
import { stationsBatchService } from '~/services/station/stations-batch.service'
import useUserFavoritesStore from '~/stores/user/user-favorites.store'
import useUserLocationStore from '~/stores/user/user-location.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Favoritos: preço atual de cada posto salvo e o aviso quando algum baixou. */
const useFavoriteListStore = defineStore('useFavoriteListStore', () => {
  const favorites = useUserFavoritesStore()
  const preferences = useUserPreferencesStore()
  const location = useUserLocationStore()

  const stations = useShow({
    findService: stationsBatchService,
    getPayload: () => ({ ids: favorites.ids }),
    errorMessage: 'Não foi possível carregar seus favoritos.',
  })

  const drops = useShow({
    findService: priceDropsService,
    getPayload: () => ({ days: FAVORITES_DROPS_DAYS, ids: favorites.ids }),
  })

  /** Uma linha por favorito, na ordem em que foram salvos (remover some na hora). */
  const rows = computed(() =>
    favorites.ids
      .map((id) => stations.data.value?.find((station) => station.id === id))
      .filter((station): station is Station => Boolean(station))
      .map((station) => ({
        station,
        price: priceFor(station, preferences.fuel),
        drop: drops.data.value?.find((drop) => drop.id === station.id && drop.fuel === preferences.fuel),
        distance: location.user ? distanceBetween(location.user, station) : null,
      })),
  )

  async function init() {
    if (favorites.count === 0) {
      stations.reset()
      drops.reset()
      return
    }
    await Promise.all([stations.find(), drops.find()])
  }

  return {
    rows,
    count: computed(() => favorites.count),
    isLoading: computed(() => stations.isLoading.value),
    error: computed(() => stations.error.value),
    init,
    toggleFavorite: favorites.toggle,
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useFavoriteListStore, import.meta.hot))

export default useFavoriteListStore
