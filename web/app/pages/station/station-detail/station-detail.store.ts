import { acceptHMRUpdate, defineStore } from 'pinia'
import { stationCompareService } from '~/services/station/station-compare.service'
import { stationHistoryService } from '~/services/station/station-history.service'
import type { Station } from '~/services/station/station.model'
import { stationsBatchService } from '~/services/station/stations-batch.service'
import useUserFavoritesStore from '~/stores/user/user-favorites.store'
import useUserLocationStore from '~/stores/user/user-location.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'
import useStationMapStore from '../station-map/station-map.store'
import type { ChartPoint } from '~/types/chart-point'

/**
 * Detalhe do posto (`/posto/:stationId`): preços, comparação com os vizinhos,
 * nota, histórico e as ações (rota, favoritar, informar preço, avaliar).
 */
const useStationDetailStore = defineStore('useStationDetailStore', () => {
  const params = useParams<{ stationId: string }>()
  const map = useStationMapStore()
  const preferences = useUserPreferencesStore()
  const location = useUserLocationStore()
  const favorites = useUserFavoritesStore()

  /** Posto buscado pelo id quando não está entre os do mapa (link direto, vindo do ranking). */
  const fetched = useShow({
    findService: stationsBatchService,
    getPayload: () => ({ ids: [params.value.stationId], ...(location.user ?? {}) }),
    errorMessage: 'Não foi possível carregar este posto.',
  })

  const comparison = useShow({
    findService: stationCompareService,
    getPayload: () => ({ stationId: params.value.stationId, fuel: preferences.fuel }),
  })

  const history = useShow({
    findService: stationHistoryService,
    getPayload: () => ({ stationId: params.value.stationId, days: 180 }),
  })

  /** Os dados do mapa vêm primeiro: depois de informar um preço, ele já aparece aqui. */
  const station = computed<Station | null>(
    () =>
      map.findStation(params.value.stationId) ??
      fetched.data.value?.find((s) => s.id === params.value.stationId) ??
      null,
  )

  const title = computed(() => (station.value ? stationLabel(station.value) : 'Posto'))

  const subtitle = computed(() => {
    const s = station.value
    if (!s) return ''
    const brand = s.brand && s.brand !== s.name ? brandLabel(s.brand) : null
    return [brand, s.city].filter(Boolean).join(' · ')
  })

  /** "1,2 km de você" ou, sem localização, "3 km do centro do mapa". */
  const distanceText = computed(() => {
    const s = station.value
    if (!s) return ''
    return location.user
      ? `${formatDistance(distanceBetween(location.user, s))} de você`
      : `${formatDistance(distanceBetween(map.anchor, s))} do centro do mapa`
  })

  const isFavorite = computed(() => (station.value ? favorites.isFavorite(station.value.id) : false))

  const historyPoints = computed<ChartPoint[]>(() =>
    (history.data.value ?? [])
      .filter((point) => point.fuel === preferences.fuel)
      .map((point) => ({ date: point.collectedOn, value: point.value })),
  )

  /** Garante o posto carregado e centraliza o mapa nele. */
  async function loadStation() {
    if (!map.findStation(params.value.stationId)) await fetched.find()
    if (station.value) map.focus(station.value, 16)
  }

  let loadedId: string | null = null

  /** Abre o posto: comparação e histórico só são buscados de novo se o posto mudou. */
  async function init() {
    await loadStation()
    if (loadedId === params.value.stationId) return
    loadedId = params.value.stationId
    history.reset()
    void history.find()
    findComparison()
  }

  /** A comparação depende do combustível (e devolve 404 quando o posto não tem preço dele). */
  function findComparison() {
    comparison.reset()
    void comparison.find()
  }

  function toggleFavorite() {
    if (station.value) favorites.toggle(station.value.id)
  }

  function goClose() {
    return go('station-map')
  }

  function goStation(stationId: string) {
    return go('station-detail', { stationId })
  }

  function goPriceReport() {
    return go('station-price-report', { stationId: params.value.stationId })
  }

  function goRate() {
    return go('station-rate', { stationId: params.value.stationId })
  }

  return {
    station,
    title,
    subtitle,
    distanceText,
    isFavorite,
    historyPoints,
    comparison: computed(() => comparison.data.value),
    isLoading: computed(() => fetched.isLoading.value),
    error: computed(() => fetched.error.value),
    init,
    loadStation,
    findComparison,
    toggleFavorite,
    goClose,
    goStation,
    goPriceReport,
    goRate,
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useStationDetailStore, import.meta.hot))

export default useStationDetailStore
