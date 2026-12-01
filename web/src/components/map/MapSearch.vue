<script setup lang="ts">
import { Fuel, MapPin, Search, X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'

import { stationLabel } from '@/services/format'
import { searchAddresses, type AddressResult } from '@/services/geocode'
import { searchStations } from '@/services/stations'
import type { StationSummary } from '@/services/types'

/** Busca por posto (nome, bandeira, endereço) e por endereço (Nominatim), com debounce. */
const emit = defineEmits<{ station: [station: StationSummary]; place: [place: AddressResult] }>()

const text = ref('')
const open = ref(false)
const loading = ref(false)
const stations = ref<StationSummary[]>([])
const places = ref<AddressResult[]>([])
const activeIndex = ref(-1)
let timer: ReturnType<typeof setTimeout> | undefined
let controller: AbortController | null = null

type Option = { kind: 'station'; item: StationSummary } | { kind: 'place'; item: AddressResult }
const options = computed<Option[]>(() => [
  ...stations.value.map((item) => ({ kind: 'station' as const, item })),
  ...places.value.map((item) => ({ kind: 'place' as const, item })),
])

watch(text, (value) => {
  clearTimeout(timer)
  controller?.abort()
  activeIndex.value = -1
  const query = value.trim()
  if (query.length < 2) {
    stations.value = []
    places.value = []
    loading.value = false
    return
  }
  loading.value = true
  // Espera o motorista parar de digitar: o Nominatim pede no máximo 1 busca por segundo.
  timer = setTimeout(async () => {
    controller = new AbortController()
    const { signal } = controller
    const [s, p] = await Promise.all([
      searchStations(query, signal).catch(() => []),
      searchAddresses(query, signal).catch(() => []),
    ])
    if (signal.aborted) return
    stations.value = s
    places.value = p
    loading.value = false
    open.value = true
  }, 450)
})

function choose(option: Option) {
  open.value = false
  text.value = ''
  if (option.kind === 'station') emit('station', option.item)
  else emit('place', option.item)
}

/** Fecha depois do clique numa opção ter sido tratado. */
function closeSoon() {
  setTimeout(() => (open.value = false), 150)
}

function onKey(event: KeyboardEvent) {
  const n = options.value.length
  if (event.key === 'ArrowDown' && n) activeIndex.value = (activeIndex.value + 1) % n
  else if (event.key === 'ArrowUp' && n) activeIndex.value = (activeIndex.value - 1 + n) % n
  else if (event.key === 'Enter' && options.value[activeIndex.value]) choose(options.value[activeIndex.value]!)
  else if (event.key === 'Escape') open.value = false
  else return
  event.preventDefault()
}
</script>

<template>
  <div class="relative">
    <div class="flex h-12 items-center gap-2 rounded-(--radius-card) border-2 border-line bg-surface px-4 focus-within:border-laterite">
      <Search :size="18" class="shrink-0 text-ink-muted" aria-hidden="true" />
      <input
        v-model="text"
        type="search"
        role="combobox"
        aria-label="Buscar posto ou endereço"
        aria-controls="search-results"
        :aria-expanded="open && text.trim().length >= 2"
        :aria-activedescendant="activeIndex >= 0 ? `search-option-${activeIndex}` : undefined"
        placeholder="Buscar posto ou endereço"
        autocomplete="off"
        class="h-full w-full bg-transparent outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
        @focus="open = true"
        @keydown="onKey"
        @blur="closeSoon"
      />
      <button v-if="text" type="button" class="grid size-11 place-items-center rounded-full hover:bg-stone-soft" aria-label="Limpar busca" @click="text = ''">
        <X :size="16" aria-hidden="true" />
      </button>
    </div>

    <div
      v-if="open && text.trim().length >= 2"
      id="search-results"
      role="listbox"
      class="absolute inset-x-0 top-14 z-[1200] max-h-80 overflow-y-auto rounded-(--radius-card) border border-line bg-surface py-1 shadow-[0_8px_24px_rgb(30_27_24/0.16)]"
    >
      <p v-if="loading" class="px-4 py-3 text-sm text-ink-muted">Buscando…</p>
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
          <component :is="option.kind === 'station' ? Fuel : MapPin" :size="18" class="mt-0.5 shrink-0 text-laterite" aria-hidden="true" />
          <span v-if="option.kind === 'station'" class="min-w-0">
            <span class="block font-bold">{{ stationLabel(option.item) }}</span>
            <span class="block truncate text-sm text-ink-muted">{{ [option.item.address, option.item.city].filter(Boolean).join(' · ') }}</span>
          </span>
          <span v-else class="min-w-0">
            <span class="block truncate">{{ option.item.label }}</span>
            <span class="block text-sm text-ink-muted">Endereço</span>
          </span>
        </button>
        <p v-if="places.length" class="px-4 pt-1 pb-2 text-xs text-ink-muted">Endereços: © OpenStreetMap (Nominatim)</p>
      </template>
    </div>
  </div>
</template>
