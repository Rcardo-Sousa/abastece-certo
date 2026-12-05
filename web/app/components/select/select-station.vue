<script setup lang="ts">
import { X } from 'lucide-vue-next'
import type { StationSummary } from '~/services/station/station.model'
import { stationsSearchService } from '~/services/station/stations-search.service'

/** Filtro "posto": busca pelo nome e prende um posto (ou nenhum). */
const model = defineModel<StationSummary | null>({ required: true })
const emit = defineEmits<{ change: [station: StationSummary | null] }>()

const text = ref('')
const results = ref<StationSummary[]>([])

const search = debounce(async (query: string) => {
  results.value = query.length >= 2 ? (await stationsSearchService({ q: query }).catch(() => ({ data: [] }))).data : []
}, 300)

watch(text, (value) => search(value.trim()))

function choose(station: StationSummary | null) {
  model.value = station
  text.value = ''
  results.value = []
  emit('change', station)
}
</script>

<template>
  <div class="relative">
    <div
      v-if="model"
      class="flex h-11 items-center gap-2 rounded-(--radius-card) border-2 border-ink bg-ink pr-1 pl-4 text-sm font-bold text-white"
    >
      <span class="max-w-48 truncate">{{ stationLabel(model) }}</span>
      <button
        type="button"
        class="grid size-11 place-items-center rounded-full hover:bg-white/15"
        aria-label="Remover filtro de posto"
        @click="choose(null)"
      >
        <X :size="16" aria-hidden="true" />
      </button>
    </div>
    <input
      v-else
      v-model="text"
      type="search"
      aria-label="Filtrar por posto"
      placeholder="Filtrar por posto"
      class="h-11 w-52 rounded-(--radius-card) border-2 border-line bg-surface px-4 text-sm outline-none focus:border-laterite"
    />
    <ul
      v-if="results.length"
      class="absolute top-12 left-0 z-20 w-72 rounded-(--radius-card) border border-line bg-surface py-1 shadow-[0_8px_24px_rgb(30_27_24/0.16)]"
    >
      <li v-for="station in results" :key="station.id">
        <button type="button" class="w-full px-4 py-2 text-left hover:bg-stone-soft" @click="choose(station)">
          <span class="block font-bold">{{ stationLabel(station) }}</span>
          <span class="block truncate text-sm text-ink-muted">{{ station.city }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>
