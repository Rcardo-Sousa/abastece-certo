<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

/** Paginação: "120 postos · página 2 de 6" + anterior/próxima. */
const props = defineProps<{ page: number; totalPages: number; total: number; itemLabel?: string }>()
const emit = defineEmits<{ change: [page: number] }>()
</script>

<template>
  <div v-if="totalPages > 1" class="mt-3 flex items-center justify-between gap-3">
    <span class="num text-sm text-ink-muted">
      {{ total }} {{ itemLabel ?? 'itens' }} · página {{ page }} de {{ totalPages }}
    </span>
    <div class="flex gap-2">
      <button
        type="button"
        class="grid size-10 place-items-center rounded-full border-2 border-line disabled:opacity-40"
        :disabled="page <= 1"
        aria-label="Página anterior"
        @click="emit('change', props.page - 1)"
      >
        <ChevronLeft :size="18" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="grid size-10 place-items-center rounded-full border-2 border-line disabled:opacity-40"
        :disabled="page >= totalPages"
        aria-label="Próxima página"
        @click="emit('change', props.page + 1)"
      >
        <ChevronRight :size="18" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
