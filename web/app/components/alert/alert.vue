<script setup lang="ts">
import { X } from 'lucide-vue-next'

/**
 * Faixa de aviso. `danger` usa role="alert" (leitor de tela fala na hora).
 * Com `closable`, mostra um X e emite `close`.
 */
const props = withDefaults(
  defineProps<{ variant?: 'danger' | 'success' | 'info' | 'dark'; text?: string; closable?: boolean }>(),
  { variant: 'danger' },
)
const emit = defineEmits<{ close: [] }>()

const VARIANTS = {
  danger: 'bg-danger text-white',
  success: 'bg-buriti text-white',
  info: 'bg-[#1F5FBF] text-white',
  dark: 'bg-ink/90 text-white',
}
const role = computed(() => (props.variant === 'danger' ? 'alert' : 'status'))
</script>

<template>
  <div
    class="flex items-start gap-2 rounded-(--radius-card) px-3 py-2 text-sm font-bold"
    :class="VARIANTS[variant]"
    :role="role"
  >
    <p class="min-w-0 flex-1">
      <slot>{{ text }}</slot>
    </p>
    <button
      v-if="closable"
      type="button"
      class="-m-1 shrink-0 rounded-md p-1 hover:bg-white/15"
      aria-label="Fechar aviso"
      @click="emit('close')"
    >
      <X :size="18" aria-hidden="true" />
    </button>
  </div>
</template>
