<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { RouterLink } from 'vue-router'

import FuelPicker from '@/components/common/FuelPicker.vue'
import FuelRangeChart from '@/components/dashboard/FuelRangeChart.vue'
import MeterRow from '@/components/dashboard/MeterRow.vue'
import StationFilter from '@/components/dashboard/StationFilter.vue'
import StationsTable from '@/components/dashboard/StationsTable.vue'
import PriceHistoryChart, { type ChartPoint } from '@/components/station/PriceHistoryChart.vue'
import { useFuel } from '@/composables/preferences'
import { formatDay, formatPrice, FUEL_LABELS, stationLabel, timeAgo } from '@/services/format'
import { fetchDashboard, fetchHistory } from '@/services/insights'
import type { City, Dashboard, HistoryPoint, StationSummary } from '@/services/types'

const PERIODS = [
  { days: 30, label: '30 dias' },
  { days: 90, label: '3 meses' },
  { days: 180, label: '6 meses' },
]
const CITIES: Array<{ value: City | undefined; label: string }> = [
  { value: undefined, label: 'Cuiabá e VG' },
  { value: 'Cuiabá', label: 'Cuiabá' },
  { value: 'Várzea Grande', label: 'Várzea Grande' },
]

/** Semana com menos postos que isso tem amostra pequena demais para indicar tendência. */
const MIN_SAMPLE = 5

const days = ref(90)
const city = ref<City | undefined>(undefined)
const fuel = useFuel()
const station = ref<StationSummary | null>(null)

const data = shallowRef<Dashboard | null>(null)
const stationHistory = shallowRef<HistoryPoint[] | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

// Os filtros valem para tudo abaixo deles. Enquanto recarrega, o quadro anterior fica (esmaecido).
watch(
  () => [days.value, city.value, fuel.value] as const,
  async ([d, c, f]) => {
    loading.value = true
    error.value = null
    try {
      // A API ignora o combustível só na comparação entre combustíveis.
      data.value = await fetchDashboard({ days: d, city: c, fuel: f })
    } catch {
      error.value = 'Não foi possível carregar o painel. Tente de novo em instantes.'
    } finally {
      loading.value = false
    }
  },
  { immediate: true },
)

watch(
  () => [station.value?.id, days.value, fuel.value] as const,
  async ([id, d, f]) => {
    stationHistory.value = id ? await fetchHistory({ days: d, fuel: f, stationId: id }).catch(() => []) : null
  },
)

const history = computed<ChartPoint[]>(() => {
  const source = stationHistory.value ?? data.value?.history ?? []
  return source
    .filter((p) => p.fuel === fuel.value)
    .map((p) => ({ date: p.week, value: p.average, low: p.min, high: p.max, count: p.stations }))
})
const fuelStats = computed(() => data.value?.fuels.find((f) => f.fuel === fuel.value) ?? null)
const periodLabel = computed(() => PERIODS.find((p) => p.days === days.value)?.label ?? `${days.value} dias`)
</script>

<template>
  <div class="h-full overflow-y-auto">
    <div class="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
      <header class="flex flex-col gap-1">
        <h1 class="text-3xl font-bold">Painel de preços</h1>
        <p class="text-ink-muted">
          Preços reais de Cuiabá e Várzea Grande: pesquisa semanal da ANP e envios dos motoristas.
        </p>
      </header>

      <section class="flex flex-wrap items-center gap-2" aria-label="Filtros">
        <div class="flex gap-1 rounded-(--radius-card) border-2 border-line bg-surface p-1" role="radiogroup" aria-label="Período">
          <button
            v-for="p in PERIODS"
            :key="p.days"
            type="button"
            role="radio"
            :aria-checked="days === p.days"
            class="h-10 rounded-(--radius-card) px-3 text-sm font-bold"
            :class="days === p.days ? 'bg-ink text-white' : 'hover:bg-stone-soft'"
            @click="days = p.days"
          >
            {{ p.label }}
          </button>
        </div>
        <div class="flex gap-1 rounded-(--radius-card) border-2 border-line bg-surface p-1" role="radiogroup" aria-label="Cidade">
          <button
            v-for="c in CITIES"
            :key="c.label"
            type="button"
            role="radio"
            :aria-checked="city === c.value"
            class="h-10 rounded-(--radius-card) px-3 text-sm font-bold"
            :class="city === c.value ? 'bg-ink text-white' : 'hover:bg-stone-soft'"
            @click="city = c.value"
          >
            {{ c.label }}
          </button>
        </div>
        <StationFilter v-model="station" />
      </section>
      <FuelPicker v-model="fuel" />

      <p v-if="error" class="rounded-(--radius-card) bg-danger px-3 py-2 font-bold text-white" role="alert">{{ error }}</p>

      <div v-if="data" class="flex flex-col gap-6" :class="loading && 'opacity-60 transition-opacity'">
        <p class="num rounded-(--radius-card) border border-line bg-surface p-4 text-lg leading-relaxed">
          <strong>{{ data.totals.stations }}</strong> postos no mapa ·
          <strong>{{ data.totals.withPrice }}</strong> com preço nos últimos {{ periodLabel }} ·
          <strong>{{ data.totals.fresh }}</strong> atualizados na última semana
          <template v-if="fuelStats">
            · {{ FUEL_LABELS[fuel] }} de <strong>{{ formatPrice(fuelStats.min, fuel) }}</strong> a
            <strong>{{ formatPrice(fuelStats.max, fuel) }}</strong>, média
            <strong>{{ formatPrice(fuelStats.average, fuel) }}</strong>
          </template>
        </p>

        <section class="rounded-(--radius-card) border border-line bg-surface p-4" aria-labelledby="history-title">
          <h2 id="history-title" class="text-lg font-bold">
            {{ FUEL_LABELS[fuel] }} semana a semana<template v-if="station"> em {{ stationLabel(station) }}</template>
          </h2>
          <p class="mb-3 text-sm text-ink-muted">
            Linha: preço médio da semana. Faixa: do menor ao maior preço encontrado.
            <template v-if="!station">Semanas com menos de {{ MIN_SAMPLE }} postos aparecem tracejadas: amostra pequena, não indicam tendência.</template>
          </p>
          <PriceHistoryChart
            :points="history"
            :title="`Preço médio semanal da ${FUEL_LABELS[fuel]}`"
            :height="240"
            :min-count="station ? 0 : MIN_SAMPLE"
          />
        </section>

        <div class="grid gap-6 lg:grid-cols-2">
          <section class="rounded-(--radius-card) border border-line bg-surface p-4 lg:col-span-2" aria-labelledby="fuels-title">
            <h2 id="fuels-title" class="text-lg font-bold">Combustíveis lado a lado</h2>
            <p class="mb-3 text-sm text-ink-muted">Último preço de cada posto no período. GNV em R$/m³.</p>
            <FuelRangeChart :fuels="data.fuels" :selected="fuel" />
            <p v-if="fuelStats" class="mt-3 text-sm">
              {{ FUEL_LABELS[fuel] }} mais barata:
              <RouterLink :to="{ path: '/', query: { posto: fuelStats.cheapest.id } }" class="font-bold text-laterite underline">
                {{ fuelStats.cheapest.name ?? 'Posto sem nome' }}</RouterLink>
              ({{ formatPrice(fuelStats.cheapest.value, fuel) }}) · mais cara: {{ fuelStats.priciest.name ?? 'Posto sem nome' }}
              ({{ formatPrice(fuelStats.priciest.value, fuel) }}).
            </p>
          </section>

          <section class="rounded-(--radius-card) border border-line bg-surface p-4" aria-labelledby="cities-title">
            <h2 id="cities-title" class="text-lg font-bold">Postos por cidade</h2>
            <p class="mb-3 text-sm text-ink-muted">Com preço de {{ FUEL_LABELS[fuel].toLowerCase() }} no período.</p>
            <div class="flex flex-col gap-3">
              <MeterRow
                v-for="c in data.byCity"
                :key="c.city"
                :label="c.city"
                :value="c.withPrice"
                :total="c.stations"
                :detail="c.average ? `média ${formatPrice(c.average)}` : undefined"
              />
            </div>
          </section>

          <section class="rounded-(--radius-card) border border-line bg-surface p-4" aria-labelledby="fresh-title">
            <h2 id="fresh-title" class="text-lg font-bold">Atualização dos dados</h2>
            <div class="mt-3 flex flex-col gap-3">
              <MeterRow label="Preço na semana" :value="data.totals.fresh" :total="data.totals.stations" />
              <ul class="num flex flex-col gap-1 text-sm text-ink-muted">
                <li>
                  Última coleta da ANP:
                  <strong class="text-ink">{{ data.freshness.lastAnpCollection ? formatDay(data.freshness.lastAnpCollection) : 'nenhuma no período' }}</strong>
                </li>
                <li>
                  Último preço de motorista:
                  <strong class="text-ink">{{ data.freshness.lastDriverReport ? timeAgo(data.freshness.lastDriverReport) : 'nenhum no período' }}</strong>
                </li>
                <li>
                  No período: <strong class="text-ink">{{ data.freshness.anpPrices }}</strong> preços da ANP e
                  <strong class="text-ink">{{ data.freshness.driverPrices }}</strong> de motoristas.
                </li>
              </ul>
              <p class="text-sm text-ink-muted">
                A ANP pesquisa uma amostra de cerca de 36 postos por semana na região; o resto depende dos motoristas.
              </p>
            </div>
          </section>
        </div>

        <section class="rounded-(--radius-card) border border-line bg-surface p-4" aria-labelledby="drops-title">
          <h2 id="drops-title" class="text-lg font-bold">Maiores quedas de preço</h2>
          <p class="mb-3 text-sm text-ink-muted">O último preço do posto comparado com o anterior, no período.</p>
          <p v-if="data.drops.length === 0" class="text-sm text-ink-muted">Nenhuma queda de R$ 0,05 ou mais no período.</p>
          <ul v-else class="divide-y divide-line">
            <li v-for="d in data.drops" :key="`${d.id}-${d.fuel}`" class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
              <span class="min-w-0">
                <RouterLink :to="{ path: '/', query: { posto: d.id } }" class="font-bold hover:text-laterite hover:underline">
                  {{ d.name ?? 'Posto sem nome' }}
                </RouterLink>
                <span class="block text-sm text-ink-muted">{{ d.city }} · {{ FUEL_LABELS[d.fuel] }}</span>
              </span>
              <span class="num text-sm">
                {{ formatPrice(d.previous) }} <span class="text-ink-muted">({{ formatDay(d.previousOn) }})</span>
                → <strong>{{ formatPrice(d.current) }}</strong> <span class="text-ink-muted">({{ formatDay(d.collectedOn) }})</span>
                <strong class="ml-2 text-buriti">−{{ formatPrice(-d.diff) }}</strong>
              </span>
            </li>
          </ul>
        </section>

        <section class="rounded-(--radius-card) border border-line bg-surface p-4" aria-labelledby="table-title">
          <h2 id="table-title" class="mb-3 text-lg font-bold">{{ FUEL_LABELS[fuel] }} por posto</h2>
          <StationsTable :days="days" :city="city" :fuel="fuel" />
        </section>

        <p class="text-sm text-ink-muted">
          Fontes: ANP (Levantamento de Preços de Combustíveis e cadastro de revendedores), OpenStreetMap e motoristas do Abastece Certo.
        </p>
      </div>
      <p v-else-if="loading" class="text-ink-muted">Carregando o painel…</p>
    </div>
  </div>
</template>
