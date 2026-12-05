<script setup lang="ts">
import useDashboardOverviewStore from '../dashboard-overview.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Combustíveis lado a lado, com o mais barato e o mais caro do escolhido. */
const store = useDashboardOverviewStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <XCard
    v-if="store.data"
    title="Combustíveis lado a lado"
    subtitle="Último preço de cada posto no período. GNV em R$/m³."
  >
    <XChartFuelRange :fuels="store.data.fuels" :selected="preferences.fuel" />
    <p v-if="store.fuelStats" class="mt-3 text-sm">
      {{ FUEL_LABELS[preferences.fuel] }} mais barata:
      <NuxtLink
        :to="{ name: 'station-detail', params: { stationId: store.fuelStats.cheapest.id } }"
        class="font-bold text-laterite underline"
      >
        {{ store.fuelStats.cheapest.name ?? 'Posto sem nome' }}</NuxtLink
      >
      ({{ formatPrice(store.fuelStats.cheapest.value, preferences.fuel) }}) · mais cara:
      {{ store.fuelStats.priciest.name ?? 'Posto sem nome' }} ({{
        formatPrice(store.fuelStats.priciest.value, preferences.fuel)
      }}).
    </p>
  </XCard>
</template>
