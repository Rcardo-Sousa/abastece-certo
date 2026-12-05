<script setup lang="ts">
import useDashboardOverviewStore from '../dashboard-overview.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** O resumo em uma frase: totais e a faixa de preço do combustível. */
const store = useDashboardOverviewStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <p v-if="store.data" class="num rounded-(--radius-card) border border-line bg-surface p-4 text-lg leading-relaxed">
    <strong>{{ store.data.totals.stations }}</strong> postos no mapa ·
    <strong>{{ store.data.totals.withPrice }}</strong> com preço nos últimos {{ store.periodLabel }} ·
    <strong>{{ store.data.totals.fresh }}</strong> atualizados na última semana
    <template v-if="store.fuelStats">
      · {{ FUEL_LABELS[preferences.fuel] }} de
      <strong>{{ formatPrice(store.fuelStats.min, preferences.fuel) }}</strong> a
      <strong>{{ formatPrice(store.fuelStats.max, preferences.fuel) }}</strong>, média
      <strong>{{ formatPrice(store.fuelStats.average, preferences.fuel) }}</strong>
    </template>
  </p>
</template>
