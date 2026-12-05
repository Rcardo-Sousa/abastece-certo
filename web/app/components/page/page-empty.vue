<script setup lang="ts">
/** Estado vazio de uma tela: o que falta e o que fazer (slot `action`). */
defineProps<{ title: string }>()

const id = useId()
</script>

<template>
  <section
    class="flex flex-col items-start gap-3 rounded-(--radius-card) border border-line bg-surface p-5"
    :aria-labelledby="id"
  >
    <h2 :id="id" class="text-lg font-bold">{{ title }}</h2>
    <p class="text-ink-muted"><slot /></p>
    <slot name="action" />
  </section>
</template>
