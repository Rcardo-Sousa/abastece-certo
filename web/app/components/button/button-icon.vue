<script setup lang="ts">
import type { Component } from 'vue'

/** Botão redondo só com ícone. `label` é obrigatório: é o que o leitor de tela fala. */
withDefaults(
  defineProps<{
    icon: Component
    label: string
    size?: number
    /** plain = sem borda; bordered = círculo com borda (ex.: "minha localização"). */
    variant?: 'plain' | 'bordered'
    pressed?: boolean
    disabled?: boolean
  }>(),
  { size: 22, variant: 'plain', pressed: undefined },
)
</script>

<template>
  <button
    type="button"
    class="grid shrink-0 place-items-center rounded-full disabled:opacity-60"
    :class="
      variant === 'bordered'
        ? 'size-12 border-2 border-ink bg-surface shadow-[0_4px_12px_rgb(30_27_24/0.2)]'
        : 'size-11 hover:bg-stone-soft'
    "
    :aria-label="label"
    :aria-pressed="pressed"
    :disabled="disabled"
  >
    <slot>
      <component :is="icon" :size="size" aria-hidden="true" />
    </slot>
  </button>
</template>
