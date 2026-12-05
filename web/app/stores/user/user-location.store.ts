import { acceptHMRUpdate, defineStore } from 'pinia'
import type { LatLng } from '~/types/lat-lng'

/**
 * Onde o motorista está. Uma posição só para o app inteiro:
 * o mapa, o ranking e os favoritos usam a mesma.
 */
const useUserLocationStore = defineStore('useUserLocationStore', () => {
  /** Posição do motorista (GPS ou arrastada no mapa); null se não compartilhou. */
  const user = ref<LatLng | null>(null)
  /** Precisão do GPS em metros; null quando a posição foi ajustada à mão. */
  const accuracy = ref<number | null>(null)
  const isLocating = ref(false)
  const error = ref<string | null>(null)
  /** Centro atual do mapa: referência quando o motorista não compartilhou a posição. */
  const mapCenter = ref<LatLng>({ ...MAP_DEFAULT_CENTER })

  /** Posição usada nas contas: a do motorista, senão o centro do mapa. */
  const reference = computed<LatLng>(() => user.value ?? mapCenter.value)
  const hasUser = computed(() => user.value !== null)
  const isRough = computed(() => accuracy.value !== null && accuracy.value > LOCATION_ROUGH_ACCURACY_METERS)

  /** Pede a posição ao navegador. Devolve a posição, ou null se negou/falhou. */
  function locate(): Promise<LatLng | null> {
    if (!('geolocation' in navigator)) {
      error.value = 'Seu navegador não informa a localização.'
      return Promise.resolve(null)
    }
    isLocating.value = true
    error.value = null
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          isLocating.value = false
          user.value = { lat: coords.latitude, lng: coords.longitude }
          accuracy.value = Math.round(coords.accuracy)
          resolve(user.value)
        },
        (failure) => {
          isLocating.value = false
          error.value =
            failure.code === failure.PERMISSION_DENIED
              ? 'Localização bloqueada. Libere nas configurações do navegador.'
              : 'Não foi possível obter sua localização.'
          resolve(null)
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
      )
    })
  }

  /** O motorista arrastou o ponto azul: a posição passa a ser exata. */
  function setManual(position: LatLng) {
    user.value = position
    accuracy.value = null
  }

  function setMapCenter(position: LatLng) {
    mapCenter.value = position
  }

  return { user, accuracy, isLocating, error, mapCenter, reference, hasUser, isRough, locate, setManual, setMapCenter }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useUserLocationStore, import.meta.hot))

export default useUserLocationStore
