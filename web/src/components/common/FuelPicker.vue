<script setup lang="ts">
import { FUEL_SHORT, FUELS } from '@/services/format'
import type { Fuel } from '@/services/types'

/** Escolha do combustível: chips de toque grande, rolagem lateral no celular. */
const model = defineModel<Fuel>({ required: true })
defineProps<{ label?: string }>()
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label ?? 'Combustível'"
    class="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
  >
    <button
      v-for="fuel in FUELS"
      :key="fuel"
      type="button"
      role="radio"
      :aria-checked="model === fuel"
      class="h-11 shrink-0 rounded-(--radius-card) border-2 px-4 text-sm font-bold transition-colors duration-150"
      :class="
        model === fuel
          ? 'border-ink bg-ink text-white'
          : 'border-line bg-surface text-ink hover:border-ink'
      "
      @click="model = fuel"
    >
      {{ FUEL_SHORT[fuel] }}
    </button>
  </div>
</template>
