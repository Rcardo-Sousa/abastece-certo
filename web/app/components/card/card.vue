<script setup lang="ts">
/**
 * Bloco de conteúdo com título (seção acessível: o título nomeia a seção).
 *   <XCard title="Postos por cidade" subtitle="Com preço no período."> ... </XCard>
 */
withDefaults(defineProps<{ title?: string; subtitle?: string; highlight?: boolean }>(), { highlight: false })

const id = useId()
</script>

<template>
  <section
    class="rounded-(--radius-card) border bg-surface p-4"
    :class="highlight ? 'border-buriti' : 'border-line'"
    :aria-labelledby="title ? id : undefined"
  >
    <h2 v-if="title" :id="id" class="text-lg font-bold">
      <slot name="title">{{ title }}</slot>
    </h2>
    <p v-if="subtitle" class="mb-3 text-sm text-ink-muted">{{ subtitle }}</p>
    <slot />
  </section>
</template>
