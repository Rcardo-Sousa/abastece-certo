<script setup lang="ts">
import { computed } from 'vue'

/** Uma linha de proporção: nome e números em cima, barra embaixo (lista de medidores). */
const props = defineProps<{ label: string; value: number; total: number; detail?: string }>()
const share = computed(() => (props.total === 0 ? 0 : Math.round((props.value / props.total) * 100)))
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <span class="font-bold">{{ label }}</span>
      <span class="num text-sm text-ink-muted">
        <strong class="text-ink">{{ value }}</strong> de {{ total }} ({{ share }}%)<template v-if="detail"> · {{ detail }}</template>
      </span>
    </div>
    <div
      class="h-2.5 overflow-hidden rounded-full bg-stone-soft"
      role="meter"
      :aria-valuenow="value"
      aria-valuemin="0"
      :aria-valuemax="total"
      :aria-label="`${label}: ${value} de ${total}`"
    >
      <div class="h-full rounded-full bg-buriti" :style="{ width: `${share}%` }" />
    </div>
  </div>
</template>
