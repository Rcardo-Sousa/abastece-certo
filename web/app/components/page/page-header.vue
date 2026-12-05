<script setup lang="ts">
/** Título e subtítulo de uma tela; o slot `filters` recebe os filtros logo abaixo. */
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <header class="flex flex-col gap-4">
    <div class="flex flex-col gap-1">
      <h1 class="text-3xl font-bold">{{ title }}</h1>
      <p v-if="subtitle" class="text-ink-muted">{{ subtitle }}</p>
      <slot />
    </div>
    <div v-if="$slots.filters" class="flex flex-wrap items-center gap-2">
      <slot name="filters" />
    </div>
  </header>
</template>
