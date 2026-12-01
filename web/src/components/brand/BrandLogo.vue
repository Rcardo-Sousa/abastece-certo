<script setup lang="ts">
import BrandSymbol from './BrandSymbol.vue'

/** `onDark`: wordmark claro, para a barra em laterita. */
withDefaults(defineProps<{ onDark?: boolean; size?: number }>(), { onDark: false, size: 30 })
</script>

<template>
  <span class="inline-flex items-center gap-2">
    <!-- Na barra em laterita a gota ganha um selo claro, senão some no fundo. -->
    <span v-if="onDark" class="grid place-items-center rounded-full bg-ground p-1">
      <BrandSymbol :size="size - 6" />
    </span>
    <BrandSymbol v-else :size="size" />
    <span
      class="text-[1.25rem] leading-none font-bold tracking-[-0.01em]"
      :class="onDark ? 'text-white' : 'text-ink'"
    >
      Abastece <span :class="onDark ? 'text-gold' : 'text-laterite'">Certo</span>
    </span>
  </span>
</template>
