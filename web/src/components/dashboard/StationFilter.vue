<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { ref, watch } from 'vue'

import { stationLabel } from '@/services/format'
import { searchStations } from '@/services/stations'
import type { StationSummary } from '@/services/types'

/** Filtro "posto": busca pelo nome e prende um posto (ou nenhum). */
const model = defineModel<StationSummary | null>({ required: true })

const text = ref('')
const results = ref<StationSummary[]>([])
let timer: ReturnType<typeof setTimeout> | undefined

watch(text, (value) => {
  clearTimeout(timer)
  if (value.trim().length < 2) {
    results.value = []
    return
  }
  timer = setTimeout(async () => {
    results.value = await searchStations(value.trim()).catch(() => [])
  }, 300)
})

function choose(station: StationSummary) {
  model.value = station
  text.value = ''
  results.value = []
}
</script>

<template>
  <div class="relative">
    <div
      v-if="model"
      class="flex h-11 items-center gap-2 rounded-(--radius-card) border-2 border-ink bg-ink pr-1 pl-4 text-sm font-bold text-white"
    >
      <span class="max-w-48 truncate">{{ stationLabel(model) }}</span>
      <button type="button" class="grid size-11 place-items-center rounded-full hover:bg-white/15" aria-label="Remover filtro de posto" @click="model = null">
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
      <li v-for="s in results" :key="s.id">
        <button type="button" class="w-full px-4 py-2 text-left hover:bg-stone-soft" @click="choose(s)">
          <span class="block font-bold">{{ stationLabel(s) }}</span>
          <span class="block truncate text-sm text-ink-muted">{{ s.city }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>
