<script setup lang="ts">
/**
 * Painel sobre o mapa: folha que sobe de baixo no celular e painel lateral no computador.
 * É o componente das "rotas-modal" (`components: { default, modal }` nos `*.route.ts`):
 * o mapa continua por baixo e a URL muda (dá para compartilhar o link do posto).
 * Esc fecha (emite `close`).
 */
defineProps<{ label: string }>()
const emit = defineEmits<{ close: [] }>()

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <aside
    class="absolute inset-x-0 bottom-0 z-[1050] flex max-h-[78%] flex-col overflow-hidden rounded-t-(--radius-card) border-t border-line bg-ground shadow-[0_-8px_24px_rgb(30_27_24/0.18)] md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:max-h-none md:w-[400px] md:rounded-(--radius-card) md:border"
    :aria-label="label"
  >
    <slot />
  </aside>
</template>
