<script setup lang="ts">
/** Área rolável das telas de conteúdo, com largura máxima e espaçamento padrão. */
withDefaults(defineProps<{ width?: 'md' | 'lg' }>(), { width: 'md' })
</script>

<template>
  <div class="h-full overflow-y-auto">
    <div class="mx-auto flex flex-col gap-5 px-4 py-6" :class="width === 'lg' ? 'max-w-5xl' : 'max-w-3xl'">
      <slot />
    </div>
  </div>
</template>
