import { acceptHMRUpdate, defineStore } from 'pinia'
import { rankingService } from '~/services/ranking/ranking.service'
import type { Station } from '~/services/station/station.model'
import { stationsService } from '~/services/station/stations.service'
import type { GeocodeSearchItem } from '~/services/geocode/geocode-search.service'
import usePriceAveragesStore from '~/stores/price/price-averages.store'
import useUserLocationStore from '~/stores/user/user-location.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'
import type { LatLng } from '~/types/lat-lng'
import type { MapFlyTarget, MapView } from '~/types/map-view'

/** Arredonda em ~100 m, como a API faz no cache do ranking (mesmo ponto para tudo). */
const round3 = (p: LatLng): LatLng => ({ lat: Number(p.lat.toFixed(3)), lng: Number(p.lng.toFixed(3)) })

/**
 * Tela do mapa: postos da área visível, filtros por preço e o cartão "melhor custo".
 * O posto aberto vem da URL (`/posto/:stationId`), não de um estado solto.
 */
const useStationMapStore = defineStore('useStationMapStore', () => {
  const params = useParams<{ stationId?: string }>()
  const preferences = useUserPreferencesStore()
  const location = useUserLocationStore()
  const averages = usePriceAveragesStore()

  const filters = ref({
    /** Só postos com preço recente do combustível escolhido. */
    onlyPriced: false,
    /** Só postos abaixo da média da região. */
    belowAverage: false,
  })

  /** Área visível do mapa (atualizada quando o motorista arrasta ou dá zoom). */
  const view = ref<MapView | null>(null)
  /** A área visível é maior que o raio máximo da API: nem todos os postos aparecem. */
  const isTooFar = computed(() => (view.value?.radius ?? 0) > MAP_MAX_RADIUS_METERS)
  /** Pedido para o mapa centralizar num ponto; o componente do mapa obedece. */
  const flyTarget = ref<MapFlyTarget | null>(null)
  const selectedId = computed(() => params.value.stationId ?? null)

  /**
   * Ponto de referência das contas (anéis, melhor custo, distância no painel do posto).
   * Fica parado enquanto um posto está aberto: abrir o posto centraliza o mapa nele,
   * e a distância não pode virar "0 m".
   */
  const anchor = ref(round3(location.reference))
  watch(
    () => location.reference,
    (value) => {
      if (!selectedId.value || location.hasUser) anchor.value = round3(value)
    },
  )
  watch(selectedId, (id) => {
    if (!id) anchor.value = round3(location.reference)
  })

  const stationsList = useShow({
    findService: stationsService,
    getPayload: () => view.value ?? { ...MAP_DEFAULT_CENTER, radius: 5000 },
    errorMessage: 'Não foi possível carregar os postos.',
  })

  const bestValue = useShow({
    findService: rankingService,
    getPayload: () => ({
      ...anchor.value,
      radius: MAP_BEST_VALUE_RADIUS_METERS,
      fuel: preferences.fuel,
      liters: preferences.vehicle.liters,
      kmPerLiter: preferences.vehicle.kmPerLiter,
    }),
  })

  const stations = computed<Station[]>(() => stationsList.data.value ?? [])
  const average = computed(() => averages.averageFor(preferences.fuel))

  /** Postos que passam nos filtros de preço. */
  const visibleStations = computed(() =>
    stations.value.filter((station) => {
      const price = priceFor(station, preferences.fuel)
      const { onlyPriced, belowAverage } = filters.value
      if ((onlyPriced || belowAverage) && !price) return false
      if (belowAverage && average.value !== undefined && price && price.value >= average.value) return false
      return true
    }),
  )

  const pricedCount = computed(() => stations.value.filter((s) => priceFor(s, preferences.fuel)).length)

  /** Texto da pílula de status: "84 postos · 31 com preço de gasolina". */
  const statusText = computed(() => {
    if (stationsList.error.value) return stationsList.error.value
    if (location.error) return location.error
    if (stationsList.isLoading.value) return 'Buscando postos…'
    const total = stations.value.length
    if (total === 0) return 'Nenhum posto nesta área'
    const text = `${total} postos · ${pricedCount.value} com preço de ${FUEL_LABELS[preferences.fuel].toLowerCase()}`
    return isTooFar.value ? `${text} · aproxime para ver todos` : text
  })
  const hasError = computed(() => Boolean(stationsList.error.value || location.error))

  const findStations = debounce(() => stationsList.find(), 300)
  const findBestValue = debounce(() => bestValue.find(), 600)

  function init() {
    void averages.init()
  }

  /** O mapa mudou de lugar: guarda a área e busca os postos dela. */
  function onViewChange(next: MapView) {
    view.value = next
    location.setMapCenter({ lat: next.lat, lng: next.lng })
    findStations()
  }

  function findStation(id: string): Station | undefined {
    return stations.value.find((station) => station.id === id)
  }

  function focus(point: LatLng, zoom = 15) {
    flyTarget.value = { lat: point.lat, lng: point.lng, zoom }
  }

  /** Depois de informar preço ou avaliar: busca de novo para todos verem. */
  function refresh() {
    void averages.refresh()
    void stationsList.find()
  }

  function goStation(stationId: string) {
    return go('station-detail', { stationId })
  }

  function goPlace(place: GeocodeSearchItem) {
    focus(place, 15)
    return go('station-map')
  }

  async function goLocate() {
    const position = await location.locate()
    if (position) focus(position, 14)
  }

  return {
    filters,
    flyTarget,
    selectedId,
    anchor,
    stations,
    visibleStations,
    statusText,
    hasError,
    bestValue: computed(() => bestValue.data.value),
    bestValueIsLoading: computed(() => bestValue.isLoading.value),
    bestValueError: computed(() => bestValue.error.value),
    init,
    onViewChange,
    findStation,
    findBestValue,
    focus,
    refresh,
    goStation,
    goPlace,
    goLocate,
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useStationMapStore, import.meta.hot))

export default useStationMapStore
