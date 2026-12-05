<script setup lang="ts">
import { Check } from 'lucide-vue-next'

/** Chip liga/desliga (filtros do mapa). */
const model = defineModel<boolean>({ required: true })
defineProps<{ label: string }>()
</script>

<template>
  <button
    type="button"
    :aria-pressed="model"
    class="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-(--radius-card) border-2 px-3.5 text-sm font-bold transition-colors duration-150"
    :class="
      model ? 'border-laterite bg-laterite-soft text-laterite-deep' : 'border-line bg-surface text-ink hover:border-ink'
    "
    @click="model = !model"
  >
    <Check v-if="model" :size="16" aria-hidden="true" />
    {{ label }}
  </button>
</template>
