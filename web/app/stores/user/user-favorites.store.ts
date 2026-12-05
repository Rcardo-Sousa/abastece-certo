import { acceptHMRUpdate, defineStore } from 'pinia'
const isIdList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((id) => typeof id === 'string') && value.length <= FAVORITES_MAX

/** Postos favoritos, salvos no aparelho (sem login). O mais recente fica primeiro. */
const useUserFavoritesStore = defineStore('useUserFavoritesStore', () => {
  const ids = usePersistedRef<string[]>(STORAGE_KEYS.favorites, [], isIdList)

  const count = computed(() => ids.value.length)

  function isFavorite(id: string) {
    return ids.value.includes(id)
  }

  function toggle(id: string) {
    ids.value = isFavorite(id) ? ids.value.filter((x) => x !== id) : [id, ...ids.value].slice(0, FAVORITES_MAX)
  }

  return { ids, count, isFavorite, toggle }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useUserFavoritesStore, import.meta.hot))

export default useUserFavoritesStore
