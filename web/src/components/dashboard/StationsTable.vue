<script setup lang="ts">
import { ArrowDown, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { ref, shallowRef, watch } from 'vue'
import { RouterLink } from 'vue-router'

import { formatDay, formatPrice } from '@/services/format'
import { fetchStationsTable } from '@/services/insights'
import type { City, Fuel, StationsTable } from '@/services/types'

/** Último preço de cada posto no período: ordenável, 20 por página (paginação na API). */
const props = defineProps<{ days: number; city?: City; fuel: Fuel }>()

const sort = ref<'price' | 'name' | 'date'>('price')
const page = ref(1)
const data = shallowRef<StationsTable | null>(null)
const loading = ref(false)

const COLUMNS = [
  { key: 'name', label: 'Posto' },
  { key: 'price', label: 'Preço' },
  { key: 'date', label: 'Coleta' },
] as const

watch(
  () => [props.days, props.city, props.fuel],
  () => (page.value = 1),
)

watch(
  () => [props.days, props.city, props.fuel, sort.value, page.value] as const,
  async () => {
    loading.value = true
    try {
      data.value = await fetchStationsTable({ days: props.days, city: props.city, fuel: props.fuel, page: page.value, sort: sort.value })
    } finally {
      loading.value = false
    }
  },
  { immediate: true },
)

const pages = () => (data.value ? Math.max(1, Math.ceil(data.value.total / data.value.pageSize)) : 1)
</script>

<template>
  <div :class="loading && 'opacity-60 transition-opacity'">
    <!-- Celular: uma linha por posto, sem rolagem lateral. -->
    <div class="mb-2 flex gap-2 sm:hidden" role="group" aria-label="Ordenar por">
      <button
        v-for="col in COLUMNS"
        :key="col.key"
        type="button"
        class="h-11 rounded-(--radius-card) border-2 px-3 text-sm font-bold"
        :class="sort === col.key ? 'border-ink bg-ink text-white' : 'border-line'"
        :aria-pressed="sort === col.key"
        @click="sort = col.key"
      >
        {{ col.label }}
      </button>
    </div>
    <ul class="divide-y divide-line sm:hidden">
      <li v-for="row in data?.rows ?? []" :key="row.id" class="py-2.5">
        <div class="flex items-baseline justify-between gap-3">
          <RouterLink :to="{ path: '/', query: { posto: row.id } }" class="min-w-0 font-bold hover:text-laterite hover:underline">
            {{ row.name ?? 'Posto sem nome' }}
          </RouterLink>
          <span class="num shrink-0 font-bold">{{ formatPrice(row.value, fuel) }}</span>
        </div>
        <p class="num text-sm text-ink-muted">
          {{ formatDay(row.collectedOn) }} · {{ row.city ?? '—' }} · {{ row.source === 'anp' ? 'ANP' : 'Motorista' }}
        </p>
      </li>
      <li v-if="data && data.rows.length === 0" class="py-4 text-ink-muted">
        Nenhum posto com preço deste combustível no período.
      </li>
    </ul>
    <div class="hidden overflow-x-auto sm:block">
      <table class="w-full min-w-[520px] text-left">
        <thead>
          <tr class="border-b-2 border-ink text-sm">
            <th v-for="col in COLUMNS" :key="col.key" scope="col" class="py-2 pr-3" :aria-sort="sort === col.key ? (col.key === 'date' ? 'descending' : 'ascending') : 'none'">
              <button type="button" class="inline-flex items-center gap-1 font-bold" @click="sort = col.key">
                {{ col.label }}
                <ArrowDown v-if="sort === col.key" :size="14" aria-hidden="true" />
              </button>
            </th>
            <th scope="col" class="py-2 pr-3 font-bold">Cidade</th>
            <th scope="col" class="py-2 font-bold">Fonte</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in data?.rows ?? []" :key="row.id" class="border-b border-line">
            <td class="py-2 pr-3">
              <RouterLink :to="{ path: '/', query: { posto: row.id } }" class="font-bold hover:text-laterite hover:underline">
                {{ row.name ?? 'Posto sem nome' }}
              </RouterLink>
              <span v-if="row.brand && row.brand !== row.name" class="block text-sm text-ink-muted">{{ row.brand }}</span>
            </td>
            <td class="num py-2 pr-3 font-bold">{{ formatPrice(row.value, fuel) }}</td>
            <td class="num py-2 pr-3">{{ formatDay(row.collectedOn) }}</td>
            <td class="py-2 pr-3">{{ row.city ?? '—' }}</td>
            <td class="py-2">{{ row.source === 'anp' ? 'ANP' : 'Motorista' }}</td>
          </tr>
          <tr v-if="data && data.rows.length === 0">
            <td colspan="5" class="py-4 text-ink-muted">Nenhum posto com preço deste combustível no período.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="data && data.total > data.pageSize" class="mt-3 flex items-center justify-between gap-3">
      <span class="num text-sm text-ink-muted">{{ data.total }} postos · página {{ page }} de {{ pages() }}</span>
      <div class="flex gap-2">
        <button type="button" class="grid size-10 place-items-center rounded-full border-2 border-line disabled:opacity-40" :disabled="page <= 1" aria-label="Página anterior" @click="page--">
          <ChevronLeft :size="18" aria-hidden="true" />
        </button>
        <button type="button" class="grid size-10 place-items-center rounded-full border-2 border-line disabled:opacity-40" :disabled="page >= pages()" aria-label="Próxima página" @click="page++">
          <ChevronRight :size="18" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>
