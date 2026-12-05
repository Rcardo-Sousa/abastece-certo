<script setup lang="ts">
import useDashboardOverviewStore from '../dashboard-overview.store'

/** Maiores quedas: último preço do posto comparado com o anterior. */
const store = useDashboardOverviewStore()
</script>

<template>
  <XCard
    v-if="store.data"
    title="Maiores quedas de preço"
    subtitle="O último preço do posto comparado com o anterior, no período."
  >
    <p v-if="store.data.drops.length === 0" class="text-sm text-ink-muted">
      Nenhuma queda de R$ 0,05 ou mais no período.
    </p>
    <ul v-else class="divide-y divide-line">
      <li
        v-for="drop in store.data.drops"
        :key="`${drop.id}-${drop.fuel}`"
        class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5"
      >
        <span class="min-w-0">
          <NuxtLink
            :to="{ name: 'station-detail', params: { stationId: drop.id } }"
            class="font-bold hover:text-laterite hover:underline"
          >
            {{ drop.name ?? 'Posto sem nome' }}
          </NuxtLink>
          <span class="block text-sm text-ink-muted">{{ drop.city }} · {{ FUEL_LABELS[drop.fuel] }}</span>
        </span>
        <span class="num text-sm">
          {{ formatPrice(drop.previous) }} <span class="text-ink-muted">({{ formatDay(drop.previousOn) }})</span> →
          <strong>{{ formatPrice(drop.current) }}</strong>
          <span class="text-ink-muted">({{ formatDay(drop.collectedOn) }})</span>
          <strong class="ml-2 text-buriti">−{{ formatPrice(-drop.diff) }}</strong>
        </span>
      </li>
    </ul>
  </XCard>
</template>
