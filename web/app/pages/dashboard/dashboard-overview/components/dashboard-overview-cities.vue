<script setup lang="ts">
import useDashboardOverviewStore from '../dashboard-overview.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Quantos postos de cada cidade têm preço do combustível no período. */
const store = useDashboardOverviewStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <XCard
    v-if="store.data"
    title="Postos por cidade"
    :subtitle="`Com preço de ${FUEL_LABELS[preferences.fuel].toLowerCase()} no período.`"
  >
    <div class="flex flex-col gap-3">
      <XChartMeter
        v-for="city in store.data.byCity"
        :key="city.city"
        :label="city.city"
        :value="city.withPrice"
        :total="city.stations"
        :detail="city.average ? `média ${formatPrice(city.average)}` : undefined"
      />
    </div>
  </XCard>
</template>
