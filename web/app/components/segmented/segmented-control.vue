<script setup lang="ts" generic="T">
import type { Option } from '~/types/option'

/**
 * Escolha única entre poucas opções (combustível, raio, período, cidade).
 * - `chips`: botões soltos, rolam de lado no celular.
 * - `group`: botões dentro de uma moldura (filtros do painel).
 */
const model = defineModel<T>({ required: true })
withDefaults(defineProps<{ options: Option<T>[]; label: string; variant?: 'chips' | 'group' }>(), {
  variant: 'chips',
})
const emit = defineEmits<{ change: [value: T] }>()

function choose(value: T) {
  if (value === model.value) return
  model.value = value
  emit('change', value)
}
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    :class="
      variant === 'group'
        ? 'flex gap-1 rounded-(--radius-card) border-2 border-line bg-surface p-1'
        : 'flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]'
    "
  >
    <button
      v-for="option in options"
      :key="String(option.value)"
      type="button"
      role="radio"
      :aria-checked="model === option.value"
      class="num shrink-0 rounded-(--radius-card) px-4 text-sm font-bold transition-colors duration-150"
      :class="[
        variant === 'group' ? 'h-10 px-3' : 'h-11 border-2',
        model === option.value
          ? 'border-ink bg-ink text-white'
          : variant === 'group'
            ? 'hover:bg-stone-soft'
            : 'border-line bg-surface text-ink hover:border-ink',
      ]"
      @click="choose(option.value)"
    >
      <slot name="option" :option="option">{{ option.label }}</slot>
    </button>
  </div>
</template>
