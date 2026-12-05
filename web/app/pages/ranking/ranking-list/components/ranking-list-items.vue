<script setup lang="ts">
import useRankingListStore from '../ranking-list.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** A lista ordenada. Linha que muda de posição desliza até o novo lugar. */
const store = useRankingListStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <section aria-labelledby="ranking-title" :class="store.isLoading && 'opacity-60 transition-opacity'">
    <h2 id="ranking-title" class="sr-only">Postos ordenados</h2>
    <p
      v-if="store.data && store.items.length === 0"
      class="rounded-(--radius-card) border border-line bg-surface p-4 text-ink-muted"
    >
      Nenhum posto com preço de {{ FUEL_LABELS[preferences.fuel].toLowerCase() }} dos últimos 15 dias neste raio.
      Aumente o raio ou informe um preço no mapa.
    </p>
    <TransitionGroup v-else tag="ol" name="rerank" class="flex flex-col gap-2">
      <RankingListItem v-for="item in store.visibleItems" :key="item.id" :item="item" />
    </TransitionGroup>
    <XButton
      v-if="store.hasMore"
      variant="outline"
      size="lg"
      block
      class="mt-3"
      :label="`Mostrar todos os ${store.items.length} postos`"
      @click="store.showAll = true"
    />
  </section>
</template>

<style scoped>
.rerank-move {
  transition: transform 220ms var(--ease-out);
}
</style>
