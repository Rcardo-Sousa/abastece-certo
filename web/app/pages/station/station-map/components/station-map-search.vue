<script setup lang="ts">
import { Fuel, MapPin, Search, X } from 'lucide-vue-next'
import { geocodeSearchService, type GeocodeSearchItem } from '~/services/geocode/geocode-search.service'
import type { StationSummary } from '~/services/station/station.model'
import { stationsSearchService } from '~/services/station/stations-search.service'
import useStationMapStore from '../station-map.store'

/** Busca por posto (nome, bandeira, endereço) e por endereço (Photon/OpenStreetMap), com debounce. */
const store = useStationMapStore()

const text = ref('')
const isOpen = ref(false)
const isLoading = ref(false)
const stations = ref<StationSummary[]>([])
const places = ref<GeocodeSearchItem[]>([])
const activeIndex = ref(-1)
let controller: AbortController | null = null

type SearchOption = { kind: 'station'; item: StationSummary } | { kind: 'place'; item: GeocodeSearchItem }
const options = computed<SearchOption[]>(() => [
  ...stations.value.map((item) => ({ kind: 'station' as const, item })),
  ...places.value.map((item) => ({ kind: 'place' as const, item })),
])
const hasQuery = computed(() => text.value.trim().length >= 2)

// Espera o motorista parar de digitar: o Photon é gratuito e pede uso moderado.
const search = debounce(async (query: string) => {
  controller = new AbortController()
  const { signal } = controller
  const [foundStations, foundPlaces] = await Promise.all([
    stationsSearchService({ q: query }, { signal })
      .then((r) => r.data)
      .catch(() => []),
    geocodeSearchService({ q: query }, { signal })
      .then((r) => r.data)
      .catch(() => []),
  ])
  if (signal.aborted) return
  stations.value = foundStations
  places.value = foundPlaces
  isLoading.value = false
  isOpen.value = true
}, 450)

watch(text, (value) => {
  search.cancel()
  controller?.abort()
  activeIndex.value = -1
  const query = value.trim()
  if (query.length < 2) {
    stations.value = []
    places.value = []
    isLoading.value = false
    return
  }
  isLoading.value = true
  search(query)
})

function choose(option: SearchOption) {
  isOpen.value = false
  text.value = ''
  if (option.kind === 'station') void store.goStation(option.item.id)
  else void store.goPlace(option.item)
}

/** Fecha depois do clique numa opção ter sido tratado. */
function closeSoon() {
  setTimeout(() => (isOpen.value = false), 150)
}

function onKey(event: KeyboardEvent) {
  const total = options.value.length
  if (event.key === 'ArrowDown' && total) activeIndex.value = (activeIndex.value + 1) % total
  else if (event.key === 'ArrowUp' && total) activeIndex.value = (activeIndex.value - 1 + total) % total
  else if (event.key === 'Enter' && options.value[activeIndex.value]) choose(options.value[activeIndex.value]!)
  else if (event.key === 'Escape') isOpen.value = false
  else return
  event.preventDefault()
}
</script>

<template>
  <div class="relative">
    <div
      class="flex h-12 items-center gap-2 rounded-(--radius-card) border-2 border-line bg-surface px-4 focus-within:border-laterite"
    >
      <Search :size="18" class="shrink-0 text-ink-muted" aria-hidden="true" />
      <input
        v-model="text"
        type="search"
        role="combobox"
        aria-label="Buscar posto ou endereço"
        aria-controls="search-results"
        :aria-expanded="isOpen && hasQuery"
        :aria-activedescendant="activeIndex >= 0 ? `search-option-${activeIndex}` : undefined"
        placeholder="Buscar posto ou endereço"
        autocomplete="off"
        class="h-full w-full bg-transparent outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
        @focus="isOpen = true"
        @keydown="onKey"
        @blur="closeSoon"
      />
      <XButtonIcon v-if="text" :icon="X" :size="16" label="Limpar busca" @click="text = ''" />
    </div>

    <div
      v-if="isOpen && hasQuery"
      id="search-results"
      role="listbox"
      class="absolute inset-x-0 top-14 z-[1200] max-h-80 overflow-y-auto rounded-(--radius-card) border border-line bg-surface py-1 shadow-[0_8px_24px_rgb(30_27_24/0.16)]"
    >
      <p v-if="isLoading" class="px-4 py-3 text-sm text-ink-muted">Buscando…</p>
      <p v-else-if="options.length === 0" class="px-4 py-3 text-sm text-ink-muted">
        Nada encontrado para “{{ text.trim() }}” em Cuiabá e Várzea Grande.
      </p>
      <template v-else>
        <button
          v-for="(option, index) in options"
          :id="`search-option-${index}`"
          :key="`${option.kind}-${index}`"
          type="button"
          role="option"
          :aria-selected="index === activeIndex"
          class="flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-stone-soft"
          :class="index === activeIndex && 'bg-stone-soft'"
          @mousedown.prevent="choose(option)"
        >
          <component
            :is="option.kind === 'station' ? Fuel : MapPin"
            :size="18"
            class="mt-0.5 shrink-0 text-laterite"
            aria-hidden="true"
          />
          <span v-if="option.kind === 'station'" class="min-w-0">
            <span class="block font-bold">{{ stationLabel(option.item) }}</span>
            <span class="block truncate text-sm text-ink-muted">
              {{ [option.item.address, option.item.city].filter(Boolean).join(' · ') }}
            </span>
          </span>
          <span v-else class="min-w-0">
            <span class="block truncate">{{ option.item.label }}</span>
            <span class="block text-sm text-ink-muted">Endereço</span>
          </span>
        </button>
        <p v-if="places.length" class="px-4 pt-1 pb-2 text-xs text-ink-muted">Endereços: © OpenStreetMap (Photon)</p>
      </template>
    </div>
  </div>
</template>
