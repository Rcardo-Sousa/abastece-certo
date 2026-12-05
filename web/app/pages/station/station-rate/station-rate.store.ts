import { acceptHMRUpdate, defineStore } from 'pinia'
import { stationRateService } from '~/services/station/station-rate.service'
import useStationDetailStore from '../station-detail/station-detail.store'
import useStationMapStore from '../station-map/station-map.store'

/** Avaliar o posto com 1 a 5 estrelas (`/posto/:stationId/avaliar`). Um toque envia. */
const useStationRateStore = defineStore('useStationRateStore', () => {
  const params = useParams<{ stationId: string }>()
  const detail = useStationDetailStore()
  const map = useStationMapStore()

  const rate = useForm({
    confirmService: stationRateService,
    getDefault: () => ({ stationId: params.value.stationId, stars: 0 }),
  })

  async function init() {
    rate.init()
    await detail.loadStation()
  }

  async function goConfirm(stars: number) {
    rate.form.value.stars = stars
    const saved = await rate.confirm()
    if (!saved) return
    showSuccess('Obrigado pela avaliação!')
    map.refresh()
    await goClose()
  }

  function goClose() {
    return go('station-detail', { stationId: params.value.stationId })
  }

  return {
    station: computed(() => detail.station),
    title: computed(() => detail.title),
    error: computed(() => rate.error.value),
    isLoading: computed(() => rate.isLoading.value),
    init,
    goConfirm,
    goClose,
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useStationRateStore, import.meta.hot))

export default useStationRateStore
