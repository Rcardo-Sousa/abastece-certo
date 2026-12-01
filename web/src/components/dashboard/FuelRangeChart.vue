<script setup lang="ts">
import { computed } from 'vue'

import { formatPrice, FUEL_LABELS, sortPrices } from '@/services/format'
import type { Fuel, FuelStats } from '@/services/types'

/**
 * Combustíveis lado a lado num eixo comum de reais: a faixa do menor ao maior
 * preço encontrado e um traço na média. Os números ficam escritos ao lado,
 * então nada depende de passar o mouse.
 */
const props = defineProps<{ fuels: FuelStats[]; selected?: Fuel }>()

const rows = computed(() => {
  const list = sortPrices(props.fuels)
  if (list.length === 0) return { list: [], min: 0, max: 1 }
  const min = Math.floor(Math.min(...list.map((f) => f.min)))
  const max = Math.ceil(Math.max(...list.map((f) => f.max)))
  return { list, min, max: Math.max(max, min + 1) }
})

const pct = (value: number) => ((value - rows.value.min) / (rows.value.max - rows.value.min)) * 100
const ticks = computed(() =>
  Array.from({ length: rows.value.max - rows.value.min + 1 }, (_, i) => rows.value.min + i),
)
</script>

<template>
  <p v-if="rows.list.length === 0" class="text-sm text-ink-muted">Sem preços no período escolhido.</p>
  <div v-else class="flex flex-col gap-3">
    <div
      v-for="f in rows.list"
      :key="f.fuel"
      class="grid gap-x-4 gap-y-1 sm:grid-cols-[9rem_1fr_13rem] sm:items-center"
      :title="`${FUEL_LABELS[f.fuel]}: de ${formatPrice(f.min)} a ${formatPrice(f.max)}, média ${formatPrice(f.average)}`"
    >
      <span class="font-bold" :class="f.fuel === selected && 'text-laterite'">{{ FUEL_LABELS[f.fuel] }}</span>
      <div class="relative h-6" aria-hidden="true">
        <div class="absolute inset-x-0 top-1/2 h-px bg-line" />
        <div
          class="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-laterite/25"
          :style="{ left: `${pct(f.min)}%`, width: `${Math.max(pct(f.max) - pct(f.min), 1)}%` }"
        />
        <div
          class="absolute top-1/2 h-5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-laterite"
          :style="{ left: `${pct(f.average)}%` }"
        />
      </div>
      <span class="num text-sm text-ink-muted sm:text-right">
        <strong class="text-ink">{{ formatPrice(f.average, f.fuel) }}</strong> média
        <template v-if="f.max > f.min"> · {{ formatPrice(f.min) }}–{{ formatPrice(f.max) }}</template>
        <template v-else> · {{ f.stations }} {{ f.stations === 1 ? 'posto' : 'postos' }}</template>
      </span>
    </div>
    <div class="hidden sm:grid sm:grid-cols-[9rem_1fr_13rem] sm:gap-x-4" aria-hidden="true">
      <span />
      <div class="relative h-4">
        <span
          v-for="t in ticks"
          :key="t"
          class="num absolute -translate-x-1/2 text-[11px] whitespace-nowrap text-ink-muted"
          :style="{ left: `${pct(t)}%` }"
        >
          R$ {{ t }}
        </span>
      </div>
    </div>
  </div>
</template>
