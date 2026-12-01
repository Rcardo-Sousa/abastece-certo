<script setup lang="ts">
import { Navigation, Star, X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'

import PriceHistoryChart, { type ChartPoint } from '@/components/station/PriceHistoryChart.vue'
import PriceTable from '@/components/station/PriceTable.vue'
import RateStationForm from '@/components/station/RateStationForm.vue'
import ReportPriceForm from '@/components/station/ReportPriceForm.vue'
import { useFavorites } from '@/composables/preferences'
import {
  brandLabel,
  distanceBetween,
  formatDistance,
  formatPrice,
  formatRating,
  FUEL_LABELS,
  hasRecentPrice,
  routeLinks,
  stationLabel,
} from '@/services/format'
import { fetchComparison } from '@/services/insights'
import { fetchStationHistory } from '@/services/stations'
import type { Comparison, Fuel, PricePoint, PriceAverage, Station, StationPrice, StationRating } from '@/services/types'

const props = defineProps<{
  station: Station
  fuel: Fuel
  averages: PriceAverage[]
  /** Posição do motorista, para "1,2 km de você". */
  user: { lat: number; lng: number } | null
  /** Sem localização, a distância é contada do centro do mapa. */
  origin: { lat: number; lng: number }
}>()

const emit = defineEmits<{
  close: []
  /** Abrir outro posto (o mais barato da comparação). */
  open: [stationId: string]
  reported: [price: StationPrice]
  rated: [rating: StationRating]
}>()

const mode = ref<'details' | 'report' | 'rate'>('details')
const comparison = ref<Comparison | null>(null)
const history = ref<PricePoint[]>([])
const { isFavorite, toggle } = useFavorites()

const title = computed(() => stationLabel(props.station))
const subtitle = computed(() =>
  [props.station.brand && props.station.brand !== props.station.name ? brandLabel(props.station.brand) : null, props.station.city]
    .filter(Boolean)
    .join(' · '),
)
const distance = computed(() =>
  props.user
    ? `${formatDistance(distanceBetween(props.user, props.station))} de você`
    : `${formatDistance(distanceBetween(props.origin, props.station))} do centro do mapa`,
)
const links = computed(() => routeLinks(props.station.lat, props.station.lng))
const favorite = computed(() => isFavorite(props.station.id))

const historyPoints = computed<ChartPoint[]>(() =>
  history.value.filter((p) => p.fuel === props.fuel).map((p) => ({ date: p.collectedOn, value: p.value })),
)

watch(
  () => [props.station.id, props.fuel] as const,
  async ([id, fuel], previous) => {
    if (previous?.[0] !== id) mode.value = 'details'
    comparison.value = null
    const [cmp, points] = await Promise.all([
      fetchComparison(id, fuel).catch(() => null),
      previous?.[0] === id ? Promise.resolve(history.value) : fetchStationHistory(id).catch(() => []),
    ])
    // Só aplica se o motorista não trocou de posto enquanto carregava.
    if (props.station.id !== id) return
    comparison.value = cmp
    history.value = points
  },
  { immediate: true },
)

function onReported(price: StationPrice) {
  mode.value = 'details'
  emit('reported', price)
}

function onRated(rating: StationRating) {
  mode.value = 'details'
  emit('rated', rating)
}
</script>

<template>
  <aside
    class="absolute inset-x-0 bottom-0 z-[1050] flex max-h-[78%] flex-col overflow-hidden rounded-t-(--radius-card) border-t border-line bg-ground shadow-[0_-8px_24px_rgb(30_27_24/0.18)] md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:max-h-none md:w-[400px] md:rounded-(--radius-card) md:border"
    :aria-label="`Detalhes de ${title}`"
  >
    <header class="flex items-start gap-3 border-b border-line bg-surface px-4 pt-3 pb-3">
      <div class="min-w-0 flex-1">
        <h2 class="text-xl leading-tight font-bold">{{ title }}</h2>
        <p class="mt-0.5 text-sm text-ink-muted">
          {{ subtitle }}<template v-if="distance"><template v-if="subtitle"> · </template><span class="num">{{ distance }}</span></template>
        </p>
        <p v-if="station.address" class="mt-0.5 text-sm text-ink-muted">{{ station.address }}</p>
      </div>
      <button
        type="button"
        class="grid size-11 shrink-0 place-items-center rounded-full hover:bg-stone-soft"
        aria-label="Fechar detalhes"
        @click="emit('close')"
      >
        <X :size="22" aria-hidden="true" />
      </button>
    </header>

    <div class="flex-1 overflow-y-auto px-4 py-4">
      <ReportPriceForm
        v-if="mode === 'report'"
        :station="station"
        :fuel="fuel"
        :averages="averages"
        @cancel="mode = 'details'"
        @submitted="onReported"
      />
      <RateStationForm v-else-if="mode === 'rate'" :station="station" @cancel="mode = 'details'" @rated="onRated" />

      <div v-else class="flex flex-col gap-5">
        <div class="grid grid-cols-[1fr_auto_auto] gap-2">
          <a
            :href="links.google"
            target="_blank"
            rel="noopener"
            class="flex h-12 items-center justify-center gap-2 rounded-(--radius-card) bg-laterite font-bold text-white transition-colors duration-150 hover:bg-laterite-deep"
          >
            <Navigation :size="18" aria-hidden="true" />
            Rota
          </a>
          <a
            :href="links.waze"
            target="_blank"
            rel="noopener"
            class="flex h-12 items-center rounded-(--radius-card) border-2 border-ink px-4 font-bold"
          >
            Waze
          </a>
          <button
            type="button"
            class="grid size-12 place-items-center rounded-full border-2"
            :class="favorite ? 'border-laterite bg-laterite-soft' : 'border-line bg-surface'"
            :aria-pressed="favorite"
            :aria-label="favorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'"
            @click="toggle(station.id)"
          >
            <Star :size="22" :class="favorite ? 'fill-gold text-laterite-deep' : 'text-ink'" aria-hidden="true" />
          </button>
        </div>

        <section aria-labelledby="prices-title" class="flex flex-col gap-2">
          <h3 id="prices-title" class="font-bold">Preços</h3>
          <PriceTable :prices="station.prices" :fuel="fuel" :averages="averages" />
          <button
            type="button"
            class="h-12 rounded-(--radius-card) font-bold"
            :class="hasRecentPrice(station) ? 'border-2 border-ink' : 'bg-gold text-ink'"
            @click="mode = 'report'"
          >
            {{ hasRecentPrice(station) ? 'Informar preço' : 'Sabe o preço? Informe' }}
          </button>
        </section>

        <section v-if="comparison" aria-labelledby="compare-title" class="rounded-(--radius-card) border border-line bg-surface p-3">
          <h3 id="compare-title" class="font-bold">{{ FUEL_LABELS[fuel] }} perto daqui</h3>
          <p v-if="comparison.rank === 1" class="mt-1 text-sm">
            <strong class="text-buriti">O mais barato</strong> entre {{ comparison.total }} postos com preço num raio de
            {{ formatDistance(comparison.radius) }}.
          </p>
          <p v-else class="mt-1 text-sm">
            <strong class="num">{{ comparison.rank }}º</strong> mais barato de {{ comparison.total }} postos num raio de
            {{ formatDistance(comparison.radius) }}. O mais barato é
            <button type="button" class="font-bold text-laterite underline" @click="emit('open', comparison.cheapest.id)">
              {{ comparison.cheapest.name ?? 'Posto sem nome' }}</button>,
            <span class="num font-bold">{{ formatPrice(comparison.cheapest.value) }}</span>, a
            <span class="num">{{ formatDistance(comparison.cheapest.distanceMeters) }}</span> daqui.
          </p>
        </section>

        <section aria-labelledby="rating-title" class="flex items-center justify-between gap-3">
          <div>
            <h3 id="rating-title" class="font-bold">Avaliação dos motoristas</h3>
            <p class="num flex items-center gap-1 text-sm text-ink-muted">
              <Star v-if="station.rating.count" :size="15" class="fill-gold text-laterite-deep" aria-hidden="true" />
              {{ formatRating(station.rating) }}
            </p>
          </div>
          <button type="button" class="h-11 shrink-0 rounded-(--radius-card) border-2 border-line px-4 font-bold" @click="mode = 'rate'">
            Avaliar
          </button>
        </section>

        <section aria-labelledby="history-title" class="flex flex-col gap-2">
          <h3 id="history-title" class="font-bold">{{ FUEL_LABELS[fuel] }} nos últimos 6 meses</h3>
          <PriceHistoryChart :points="historyPoints" :title="`Preço da ${FUEL_LABELS[fuel]} em ${title}`" :height="170" />
        </section>
      </div>
    </div>
  </aside>
</template>
