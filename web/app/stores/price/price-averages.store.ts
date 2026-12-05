import { acceptHMRUpdate, defineStore } from 'pinia'
import { priceAveragesService, type PriceAveragesItem } from '~/services/price/price-averages.service'

/**
 * Média da região por combustível. Usada no mapa (filtro "abaixo da média"),
 * no painel do posto e no envio de preço. Busca uma vez; `refresh()` atualiza.
 */
const usePriceAveragesStore = defineStore('usePriceAveragesStore', () => {
  const items = ref<PriceAveragesItem[]>([])
  let loaded: Promise<void> | null = null

  /** Busca só na primeira chamada (as outras reaproveitam). */
  function init() {
    loaded ??= refresh()
    return loaded
  }

  async function refresh() {
    try {
      items.value = (await priceAveragesService()).data
    } catch {
      loaded = null // tenta de novo na próxima vez
    }
  }

  function averageFor(fuel: FuelEnum): number | undefined {
    return items.value.find((item) => item.fuel === fuel)?.average
  }

  return { items, init, refresh, averageFor }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(usePriceAveragesStore, import.meta.hot))

export default usePriceAveragesStore
