import { acceptHMRUpdate, defineStore } from 'pinia'
import { stationPriceReportService } from '~/services/station/station-price-report.service'
import usePriceAveragesStore from '~/stores/price/price-averages.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'
import useStationDetailStore from '../station-detail/station-detail.store'
import useStationMapStore from '../station-map/station-map.store'

/**
 * Informar o preço da bomba (`/posto/:stationId/informar-preco`).
 * Valida o valor, pede confirmação se estiver muito longe da média e envia.
 */
const useStationPriceReportStore = defineStore('useStationPriceReportStore', () => {
  const params = useParams<{ stationId: string }>()
  const detail = useStationDetailStore()
  const map = useStationMapStore()
  const averages = usePriceAveragesStore()
  const preferences = useUserPreferencesStore()

  const report = useForm({
    confirmService: stationPriceReportService,
    getDefault: () => ({ stationId: params.value.stationId, fuel: preferences.fuel, value: 0 }),
  })

  /** O que o motorista digitou ("6,49"). */
  const text = ref('')
  /** Valor muito longe da média: pede uma segunda confirmação antes de enviar. */
  const warning = ref<string | null>(null)

  const value = computed(() => parsePriceInput(text.value))
  const average = computed(() => averages.averageFor(report.form.value.fuel))
  /** Preço recente que o posto já tem para o combustível escolhido. */
  const current = computed(() =>
    detail.station?.prices.find((price) => price.fuel === report.form.value.fuel && !isStale(price)),
  )

  // Mudou o valor ou o combustível: a confirmação anterior não vale mais.
  watch([text, () => report.form.value.fuel], () => (warning.value = null))

  async function init() {
    report.init()
    text.value = ''
    warning.value = null
    void averages.init()
    await detail.loadStation()
  }

  async function goConfirm(confirmed = false) {
    report.error.value = null
    if (value.value === null) {
      report.error.value = `Digite o preço por litro, entre R$ ${MIN_PRICE} e R$ ${MAX_PRICE}. Ex.: 6,49`
      return
    }
    if (!confirmed && !warning.value && isSuspiciousPrice(value.value, average.value)) {
      warning.value = `${formatPrice(value.value)} está bem longe da média da região (${formatPrice(average.value!)}). Confere o valor?`
      return
    }

    report.form.value.value = value.value
    const saved = await report.confirm()
    if (!saved) return

    showSuccess('Obrigado! Seu preço já aparece para os outros motoristas.')
    map.refresh()
    await goClose()
  }

  /** "Continua esse valor": confirma o preço atual sem digitar. */
  function goConfirmCurrent() {
    if (!current.value) return
    text.value = String(current.value.value).replace('.', ',')
    return goConfirm(true)
  }

  function goClose() {
    return go('station-detail', { stationId: params.value.stationId })
  }

  return {
    form: report.form,
    text,
    warning,
    current,
    station: computed(() => detail.station),
    title: computed(() => detail.title),
    error: computed(() => report.error.value),
    isLoading: computed(() => report.isLoading.value),
    init,
    goConfirm,
    goConfirmCurrent,
    goClose,
  }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useStationPriceReportStore, import.meta.hot))

export default useStationPriceReportStore
