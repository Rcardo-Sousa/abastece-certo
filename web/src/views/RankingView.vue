<script setup lang="ts">
import { LocateFixed, MapPinned, Navigation } from 'lucide-vue-next'
import { computed, ref, shallowRef, watch } from 'vue'
import { RouterLink } from 'vue-router'

import FuelPicker from '@/components/common/FuelPicker.vue'
import VehicleSettings from '@/components/common/VehicleSettings.vue'
import { useLocation } from '@/composables/location'
import { useFuel, useVehicle } from '@/composables/preferences'
import {
  formatDay,
  formatDistance,
  formatMoney,
  formatPrice,
  FUEL_LABELS,
  routeLinks,
  stationLabel,
} from '@/services/format'
import { fetchRanking } from '@/services/insights'
import type { RankingResult } from '@/services/types'

const fuel = useFuel()
const vehicle = useVehicle()
const location = useLocation()

const RADII = [2000, 5000, 10000]
const radius = ref(5000)
/** Primeiro os 10 melhores; o resto sob demanda (lista curta é mais fácil de ler na rua). */
const showAll = ref(false)
const visibleItems = computed(() => (showAll.value ? result.value?.items ?? [] : (result.value?.items ?? []).slice(0, 10)))
const result = shallowRef<RankingResult | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const fromUser = computed(() => location.user.value !== null)

let controller: AbortController | null = null
let timer: ReturnType<typeof setTimeout> | undefined
watch(
  () => [fuel.value, vehicle.value, radius.value, location.reference.value] as const,
  () => {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      controller?.abort()
      controller = new AbortController()
      loading.value = true
      error.value = null
      try {
        const { lat, lng } = location.reference.value
        result.value = await fetchRanking(
          { lat, lng, radius: radius.value, fuel: fuel.value, liters: vehicle.value.liters, kmPerLiter: vehicle.value.kmPerLiter },
          controller.signal,
        )
      } catch (e) {
        if (!(e instanceof DOMException && e.name === 'AbortError')) error.value = 'Não foi possível calcular o ranking.'
      } finally {
        loading.value = false
      }
    }, 250)
  },
  { deep: true, immediate: true },
)

function savingsLabel(savings: number) {
  if (savings > 0.009) return `economiza ${formatMoney(savings)}`
  if (savings < -0.009) return `${formatMoney(-savings)} a mais`
  return 'referência'
}
</script>

<template>
  <div class="h-full overflow-y-auto">
    <div class="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
      <header class="flex flex-col gap-1">
        <h1 class="text-3xl font-bold">Onde vale a pena abastecer</h1>
        <p class="text-ink-muted">
          Ordenado pelo custo real: o abastecimento mais o combustível gasto para ir e voltar até o posto.
        </p>
      </header>

      <section class="flex flex-col gap-4 rounded-(--radius-card) border border-line bg-surface p-4" aria-label="Opções do ranking">
        <FuelPicker v-model="fuel" />
        <VehicleSettings />
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-bold">Raio</span>
          <button
            v-for="r in RADII"
            :key="r"
            type="button"
            class="num h-11 rounded-(--radius-card) border-2 px-4 text-sm font-bold"
            :class="radius === r ? 'border-ink bg-ink text-white' : 'border-line bg-surface hover:border-ink'"
            :aria-pressed="radius === r"
            @click="radius = r"
          >
            {{ formatDistance(r) }}
          </button>
        </div>
        <p class="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <template v-if="fromUser">Distâncias a partir da sua localização.</template>
          <template v-else>
            Distâncias a partir do centro do mapa.
            <button type="button" class="inline-flex items-center gap-1 font-bold text-laterite underline" @click="location.locate()">
              <LocateFixed :size="15" aria-hidden="true" /> Usar minha localização
            </button>
          </template>
        </p>
      </section>

      <p v-if="error" class="rounded-(--radius-card) bg-danger px-3 py-2 font-bold text-white" role="alert">{{ error }}</p>

      <section aria-labelledby="ranking-title" :class="loading && 'opacity-60 transition-opacity'">
        <h2 id="ranking-title" class="sr-only">Postos ordenados</h2>
        <p v-if="result && result.items.length === 0" class="rounded-(--radius-card) border border-line bg-surface p-4 text-ink-muted">
          Nenhum posto com preço de {{ FUEL_LABELS[fuel].toLowerCase() }} dos últimos 15 dias neste raio. Aumente o raio
          ou informe um preço no mapa.
        </p>
        <TransitionGroup v-else tag="ol" name="rerank" class="flex flex-col gap-2">
          <li
            v-for="item in visibleItems"
            :key="item.id"
            class="grid grid-cols-[2.5rem_1fr] gap-x-3 rounded-(--radius-card) border bg-surface p-3"
            :class="item.rank === 1 ? 'border-buriti' : 'border-line'"
          >
            <span
              class="num grid size-10 place-items-center rounded-full text-lg font-bold"
              :class="item.rank === 1 ? 'bg-buriti text-white' : 'bg-stone-soft text-ink'"
              :aria-label="`${item.rank}º lugar`"
            >
              {{ item.rank }}
            </span>
            <div class="min-w-0">
              <!-- O ranking é pelo custo real: é ele o número em destaque, não o preço da bomba. -->
              <div class="grid grid-cols-[1fr_auto] items-start gap-x-3">
                <h3 class="line-clamp-2 text-lg leading-tight font-bold">{{ stationLabel(item) }}</h3>
                <p class="num text-right">
                  <span class="block text-xl leading-tight font-bold">{{ formatMoney(item.totalCost) }}</span>
                  <strong
                    class="block text-sm"
                    :class="item.savings > 0.009 ? 'text-buriti' : item.savings < -0.009 ? 'text-laterite-deep' : 'text-ink-muted'"
                  >
                    {{ savingsLabel(item.savings) }}
                  </strong>
                </p>
              </div>
              <p class="num mt-1 text-sm text-ink-muted">
                <strong class="text-ink">{{ formatPrice(item.price, fuel) }}</strong> na bomba
                · {{ formatDistance(item.distanceMeters) }} · {{ item.city ?? '' }}
              </p>
              <p class="num text-sm text-ink-muted">
                {{ formatMoney(item.fillCost) }} + {{ formatMoney(item.tripCost) }} de trajeto
                · {{ item.source === 'anp' ? 'ANP' : 'motorista' }}, {{ formatDay(item.collectedOn) }}
                <template v-if="item.confidence === 'media'"> (há {{ item.ageDays }} dias)</template>
              </p>
              <div class="mt-2 flex gap-2">
                <a
                  :href="routeLinks(item.lat, item.lng).google"
                  target="_blank"
                  rel="noopener"
                  class="flex h-11 items-center gap-1.5 rounded-(--radius-card) bg-laterite px-3.5 text-sm font-bold text-white hover:bg-laterite-deep"
                >
                  <Navigation :size="15" aria-hidden="true" /> Rota
                </a>
                <RouterLink
                  :to="{ path: '/', query: { posto: item.id } }"
                  class="flex h-11 items-center gap-1.5 rounded-(--radius-card) border-2 border-line px-3.5 text-sm font-bold hover:border-ink"
                >
                  <MapPinned :size="15" aria-hidden="true" /> Ver no mapa
                </RouterLink>
              </div>
            </div>
          </li>
        </TransitionGroup>
        <button
          v-if="!showAll && (result?.items.length ?? 0) > 10"
          type="button"
          class="mt-3 h-12 w-full rounded-(--radius-card) border-2 border-ink font-bold"
          @click="showAll = true"
        >
          Mostrar todos os {{ result?.items.length }} postos
        </button>
      </section>

      <section aria-labelledby="method-title" class="rounded-(--radius-card) border border-line bg-surface p-4">
        <h2 id="method-title" class="text-lg font-bold">Como o ranking é calculado</h2>
        <ol class="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-ink-muted">
          <li>Entram só postos com preço de {{ FUEL_LABELS[fuel].toLowerCase() }} coletado nos últimos 15 dias, pela ANP ou por motoristas. Preço mais velho não ranqueia.</li>
          <li>
            Custo real = litros × preço + combustível gasto para ir e voltar até o posto
            (2 × distância ÷ km por litro × preço).
          </li>
          <li>A economia compara com o posto com preço mais próximo de você: o que você gastaria sem consultar o app.</li>
          <li>
            O custo é uma estimativa feita com o consumo e os litros que você informou acima
            ({{ vehicle.kmPerLiter }} km/l, {{ vehicle.liters }} litros). A distância é em linha reta; pela rua costuma ser um pouco maior.
          </li>
          <li>Preços com até 7 dias têm confiança alta; de 8 a 15 dias, mostramos há quantos dias foram coletados.</li>
        </ol>
        <p class="mt-3 text-sm text-ink-muted">
          Fontes: Levantamento de Preços da ANP (semanal, por amostra), cadastro de revendedores da ANP e preços informados por motoristas.
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Linha que muda de posição desliza até o novo lugar (mantém a identidade da linha). */
.rerank-move {
  transition: transform 220ms var(--ease-out);
}
</style>
