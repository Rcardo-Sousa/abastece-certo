import { computed, ref } from 'vue'

import { DEFAULT_CENTER } from '@/config/map'

export interface LatLng {
  lat: number
  lng: number
}

/** Acima disso, avisamos que a posição é aproximada (típico de computador sem GPS). */
export const ROUGH_ACCURACY_METERS = 100

// Estado único: o mapa, o ranking e os favoritos usam a mesma posição.
const user = ref<LatLng | null>(null)
const accuracy = ref<number | null>(null)
const locating = ref(false)
const error = ref<string | null>(null)
/** Centro atual do mapa: referência quando o motorista não compartilhou a posição. */
const mapCenter = ref<LatLng>({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] })

export function useLocation() {
  function locate(): Promise<LatLng | null> {
    if (!('geolocation' in navigator)) {
      error.value = 'Seu navegador não informa a localização.'
      return Promise.resolve(null)
    }
    locating.value = true
    error.value = null
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          locating.value = false
          user.value = { lat: coords.latitude, lng: coords.longitude }
          accuracy.value = Math.round(coords.accuracy)
          resolve(user.value)
        },
        (failure) => {
          locating.value = false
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

  return {
    user,
    accuracy,
    locating,
    error,
    mapCenter,
    /** Posição usada nas contas: a do motorista, senão o centro do mapa. */
    reference: computed<LatLng>(() => user.value ?? mapCenter.value),
    isRough: computed(() => accuracy.value !== null && accuracy.value > ROUGH_ACCURACY_METERS),
    locate,
    setManual,
  }
}
