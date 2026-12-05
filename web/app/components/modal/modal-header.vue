<script setup lang="ts">
import { ArrowLeft, X } from 'lucide-vue-next'

/** Cabeçalho do painel: título, linhas de apoio (slot) e o botão fechar ou voltar. */
withDefaults(defineProps<{ title: string; back?: boolean }>(), { back: false })
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <header class="flex items-start gap-3 border-b border-line bg-surface px-4 pt-3 pb-3">
    <XButtonIcon v-if="back" :icon="ArrowLeft" label="Voltar" class="-ml-2" @click="emit('close')" />
    <div class="min-w-0 flex-1">
      <h2 class="text-xl leading-tight font-bold">{{ title }}</h2>
      <slot />
    </div>
    <XButtonIcon v-if="!back" :icon="X" label="Fechar" @click="emit('close')" />
  </header>
</template>
