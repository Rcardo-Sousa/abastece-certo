import { acceptHMRUpdate, defineStore } from 'pinia'
import { dashboardService } from '~/services/dashboard/dashboard.service'
import { dashboardStationsService } from '~/services/dashboard/dashboard-stations.service'
import { priceHistoryService } from '~/services/price/price-history.service'
import type { StationSummary } from '~/services/station/station.model'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'
import type { ChartPoint } from '~/types/chart-point'

/**
 * Painel de preços: os filtros (período, cidade, combustível, posto) valem para tudo.
 * Enquanto recarrega, o quadro anterior fica na tela (esmaecido).
 */
const useDashboardOverviewStore = defineStore('useDashboardOverviewStore', () => {
  const preferences = useUserPreferencesStore()

  const filters = ref({
    days: DASHBOARD_DEFAULT_DAYS,
    city: undefined as CityEnum | undefined,
    station: null as StationSummary | null,
  })
  const sort = ref(DashboardSortEnum.PRICE)

  const dashboard = useShow({
    findService: dashboardService,
    getPayload: () => ({ days: filters.value.days, city: filters.value.city, fuel: preferences.fuel }),
    errorMessage: 'Não foi possível carregar o painel. Tente de novo em instantes.',
  })

  /** Histórico de um posto só (quando o filtro "posto" está preenchido). */
  const stationHistory = useShow({
    findService: priceHistoryService,
    getPayload: () => ({ days: filters.value.days, fuel: preferences.fuel, stationId: filters.value.station?.id }),
  })

  const table = usePaginated({
    findService: dashboardStationsService,
    getPayload: () => ({
      days: filters.value.days,
      city: filters.value.city,
      fuel: preferences.fuel,
      sort: sort.value,
    }),
  })

  const data = computed(() => dashboard.data.value)
  const fuelStats = computed(() => data.value?.fuels.find((f) => f.fuel === preferences.fuel) ?? null)
  const periodLabel = computed(
    () => DASHBOARD_PERIODS.find((p) => p.value === filters.value.days)?.label ?? `${filters.value.days} dias`,
  )

  /** Linha do gráfico semanal: do posto filtrado, ou da região toda. */
  const history = computed<ChartPoint[]>(() => {
    const source = (filters.value.station ? stationHistory.data.value : data.value?.history) ?? []
    return source
      .filter((point) => point.fuel === preferences.fuel)
      .map((point) => ({
        date: point.week,
        value: point.average,
        low: point.min,
        high: point.max,
        count: point.stations,
      }))
  })

  /** Recarrega tudo (período, cidade ou combustível mudou). */
  function find() {
    void dashboard.find()
    void table.find()
    findStationHistory()
  }

  function findStationHistory() {
    if (filters.value.station) void stationHistory.find()
    else stationHistory.reset()
  }

  function setSort(next: DashboardSortEnum) {
    sort.value = next
    void table.find()
  }

  return {
    filters,
    sort,
    data,
    fuelStats,
    periodLabel,
    history,
    tableRows: computed(() => table.data.value?.rows ?? []),
    tableTotal: computed(() => table.data.value?.total ?? 0),
    tableHasData: computed(() => table.data.value !== null),
    tablePage: table.page,
    tableTotalPages: table.totalPages,
    tableIsLoading: table.isLoading,
    goTablePage: table.goPage,
    isLoading: computed(() => dashboard.isLoading.value),
    error: computed(() => dashboard.error.value),
    find,
    findStationHistory,
    setSort,
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useDashboardOverviewStore, import.meta.hot))

export default useDashboardOverviewStore
