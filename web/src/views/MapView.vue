<script setup lang="ts">
import { LocateFixed } from 'lucide-vue-next'
import { computed, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import FuelPicker from '@/components/common/FuelPicker.vue'
import ToggleChip from '@/components/common/ToggleChip.vue'
import BestValueCard from '@/components/map/BestValueCard.vue'
import MapSearch from '@/components/map/MapSearch.vue'
import StationMap, { type MapView as View } from '@/components/map/StationMap.vue'
import StationSheet from '@/components/map/StationSheet.vue'
import { useLocation } from '@/composables/location'
import { useFuel, useVehicle } from '@/composables/preferences'
import { FUEL_LABELS, priceFor } from '@/services/format'
import type { AddressResult } from '@/services/geocode'
import { fetchAverages, fetchRanking } from '@/services/insights'
import { fetchNearbyStations, fetchStationsByIds, MAX_RADIUS_METERS } from '@/services/stations'
import type { PriceAverage, RankingResult, Station, StationSummary } from '@/services/types'

const route = useRoute()
const router = useRouter()
const fuel = useFuel()
const vehicle = useVehicle()
const location = useLocation()

const mapRef = useTemplateRef<InstanceType<typeof StationMap>>('map')
const stations = shallowRef<Station[]>([])
const averages = ref<PriceAverage[]>([])
const ranking = shallowRef<RankingResult | null>(null)
const selected = shallowRef<Station | null>(null)
const loading = ref(false)
const rankingLoading = ref(false)
const rankingError = ref(false)
const error = ref<string | null>(null)
const tooFar = ref(false)
const onlyPriced = ref(false)
const belowAverage = ref(false)
const thanks = ref<string | null>(null)

/**
 * Ponto de referência das contas (anéis, melhor custo, distância no painel do posto).
 * Fica parado enquanto um posto está aberto: abrir o posto centraliza o mapa nele,
 * e a distância não pode virar "0 m".
 */
// Arredondado em ~100 m, como a API faz no cache do ranking: assim a distância do
// painel do posto e a do cartão de melhor custo saem do mesmo ponto.
const round3 = (p: { lat: number; lng: number }) => ({ lat: Number(p.lat.toFixed(3)), lng: Number(p.lng.toFixed(3)) })
const anchor = ref(round3(location.reference.value))
watch(
  () => location.reference.value,
  (value) => {
    if (!selected.value || location.user.value) anchor.value = round3(value)
  },
)
// Fechou o posto: a referência volta a acompanhar o mapa.
watch(selected, (station) => {
  if (!station) anchor.value = round3(location.reference.value)
})

const average = computed(() => averages.value.find((a) => a.fuel === fuel.value)?.average)

/** Filtros por preço: só com preço recente, ou só abaixo da média da região. */
const visible = computed(() =>
  stations.value.filter((s) => {
    const price = priceFor(s, fuel.value)
    if ((onlyPriced.value || belowAverage.value) && !price) return false
    if (belowAverage.value && average.value !== undefined && price && price.value >= average.value) return false
    return true
  }),
)
const pricedCount = computed(() => stations.value.filter((s) => priceFor(s, fuel.value)).length)

const status = computed(() => {
  if (error.value) return error.value
  if (location.error.value) return location.error.value
  if (loading.value) return 'Buscando postos…'
  const n = stations.value.length
  if (n === 0) return 'Nenhum posto nesta área'
  const base = `${n} postos · ${pricedCount.value} com preço de ${FUEL_LABELS[fuel.value].toLowerCase()}`
  return tooFar.value ? `${base} · aproxime para ver todos` : base
})

let viewTimer: ReturnType<typeof setTimeout> | undefined
let requestId = 0
let lastView: View | null = null

function onViewChange(view: View) {
  lastView = view
  location.mapCenter.value = { lat: view.lat, lng: view.lng }
  clearTimeout(viewTimer)
  viewTimer = setTimeout(() => loadStations(view), 300)
}

async function loadStations(view: View) {
  const id = ++requestId
  tooFar.value = view.radius > MAX_RADIUS_METERS
  loading.value = true
  error.value = null
  try {
    const result = await fetchNearbyStations(view)
    if (id !== requestId) return // resposta atrasada de uma busca antiga
    stations.value = result
    if (selected.value) selected.value = result.find((s) => s.id === selected.value?.id) ?? selected.value
  } catch {
    if (id === requestId) error.value = 'Não foi possível carregar os postos.'
  } finally {
    if (id === requestId) loading.value = false
  }
}

// Melhor custo: recalcula quando muda a referência, o combustível ou o veículo.
let rankingTimer: ReturnType<typeof setTimeout> | undefined
let rankingController: AbortController | null = null
watch(
  () => [anchor.value, fuel.value, vehicle.value] as const,
  () => {
    clearTimeout(rankingTimer)
    rankingTimer = setTimeout(async () => {
      rankingController?.abort()
      rankingController = new AbortController()
      rankingLoading.value = true
      rankingError.value = false
      try {
        const { lat, lng } = anchor.value
        ranking.value = await fetchRanking(
          { lat, lng, radius: 5000, fuel: fuel.value, liters: vehicle.value.liters, kmPerLiter: vehicle.value.kmPerLiter },
          rankingController.signal,
        )
      } catch (e) {
        // Abortado por uma busca mais nova: ignora. Outro erro: avisa no cartão.
        if (!(e instanceof DOMException && e.name === 'AbortError')) rankingError.value = true
      } finally {
        rankingLoading.value = false
      }
    }, 600)
  },
  { deep: true, immediate: true },
)

async function open(stationId: string) {
  let station = stations.value.find((s) => s.id === stationId)
  if (!station) {
    const origin = location.user.value ?? undefined
    station = (await fetchStationsByIds([stationId], origin).catch(() => []))[0]
  }
  if (!station) return
  selected.value = station
  mapRef.value?.flyTo(station, 16)
}

function onSearchStation(summary: StationSummary) {
  void open(summary.id)
}

function onSearchPlace(place: AddressResult) {
  selected.value = null
  mapRef.value?.flyTo(place, 15)
}

async function locateMe() {
  const position = await location.locate()
  if (position) mapRef.value?.flyTo(position, 14)
}

function refreshAfterChange(message: string) {
  thanks.value = message
  setTimeout(() => (thanks.value = null), 4000)
  void fetchAverages(true).then((a) => (averages.value = a)).catch(() => undefined)
  if (lastView) void loadStations(lastView)
}

onMounted(async () => {
  averages.value = await fetchAverages().catch(() => [])
  // Vindo do ranking ou dos favoritos: /?posto=<id> abre o posto.
  const id = route.query.posto
  if (typeof id === 'string') {
    await open(id)
    void router.replace({ query: {} })
  }
})
</script>

<template>
  <div class="absolute inset-0">
    <StationMap
      ref="map"
      :stations="visible"
      :fuel="fuel"
      :selected-id="selected?.id ?? null"
      :best-id="ranking?.items[0]?.id ?? null"
      :user="location.user.value"
      :user-accuracy="location.accuracy.value"
      :origin="anchor"
      @view-change="onViewChange"
      @select="selected = $event"
      @user-move="location.setManual"
    />

    <div class="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-col gap-2 p-3 md:max-w-4xl">
      <div class="pointer-events-auto md:max-w-xl">
        <MapSearch @station="onSearchStation" @place="onSearchPlace" />
      </div>
      <div class="pointer-events-auto -mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none]">
        <!-- Celular: combustíveis primeiro. Telas largas: tudo cabe, filtros de preço antes. -->
        <FuelPicker v-model="fuel" class="order-1 shrink-0 overflow-visible pb-0 md:order-3" />
        <span class="order-2 h-6 w-px shrink-0 bg-ink/20" aria-hidden="true" />
        <ToggleChip v-model="onlyPriced" label="Só com preço" class="order-3 md:order-1" />
        <ToggleChip v-model="belowAverage" label="Abaixo da média" class="order-3 md:order-1" />
      </div>
    </div>

    <div
      class="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] flex flex-col items-stretch gap-2 p-3 md:right-auto md:w-[420px]"
      :class="selected && 'max-md:hidden'"
    >
      <p
        v-if="location.isRough.value"
        class="pointer-events-auto rounded-(--radius-card) bg-[#1F5FBF] px-3 py-2 text-sm font-bold text-white"
      >
        Localização aproximada (±{{ location.accuracy.value?.toLocaleString('pt-BR') }} m). Arraste o ponto azul até onde você está.
      </p>
      <p v-if="thanks" class="pointer-events-auto rounded-(--radius-card) bg-buriti px-3 py-2 text-sm font-bold text-white" role="status">
        {{ thanks }}
      </p>
      <div class="flex items-end justify-between gap-2">
        <p
          class="pointer-events-auto num rounded-(--radius-card) bg-ink/90 px-3 py-1.5 text-sm text-white"
          :class="(error || location.error.value) && 'bg-danger'"
          role="status"
        >
          {{ status }}
        </p>
        <button
          type="button"
          class="pointer-events-auto grid size-12 shrink-0 place-items-center rounded-full border-2 border-ink bg-surface shadow-[0_4px_12px_rgb(30_27_24/0.2)] disabled:opacity-60"
          :disabled="location.locating.value"
          :aria-label="location.locating.value ? 'Localizando' : 'Usar minha localização'"
          @click="locateMe"
        >
          <LocateFixed :size="22" :class="location.locating.value && 'animate-pulse'" aria-hidden="true" />
        </button>
      </div>
      <div class="pointer-events-auto">
        <BestValueCard
          :ranking="ranking"
          :fuel="fuel"
          :from-user="location.user.value !== null"
          :loading="rankingLoading"
          :error="rankingError"
          @open="open"
        />
      </div>
    </div>

    <StationSheet
      v-if="selected"
      :station="selected"
      :fuel="fuel"
      :averages="averages"
      :user="location.user.value"
      :origin="anchor"
      @close="selected = null"
      @open="open"
      @reported="refreshAfterChange('Obrigado! Seu preço já aparece para os outros motoristas.')"
      @rated="refreshAfterChange('Obrigado pela avaliação!')"
    />
  </div>
</template>
