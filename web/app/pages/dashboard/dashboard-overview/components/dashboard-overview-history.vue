<script setup lang="ts">
import useDashboardOverviewStore from '../dashboard-overview.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Preço semana a semana (região ou um posto). */
const store = useDashboardOverviewStore()
const preferences = useUserPreferencesStore()

const title = computed(() => {
  const fuel = FUEL_LABELS[preferences.fuel]
  return store.filters.station
    ? `${fuel} semana a semana em ${stationLabel(store.filters.station)}`
    : `${fuel} semana a semana`
})
</script>

<template>
  <XCard :title="title">
    <p class="mb-3 text-sm text-ink-muted">
      Linha: preço médio da semana. Faixa: do menor ao maior preço encontrado.
      <template v-if="!store.filters.station">
        Semanas com menos de {{ DASHBOARD_MIN_SAMPLE }} postos aparecem tracejadas: amostra pequena, não indicam
        tendência.
      </template>
    </p>
    <XChartPriceHistory
      :points="store.history"
      :title="`Preço médio semanal da ${FUEL_LABELS[preferences.fuel]}`"
      :height="240"
      :min-count="store.filters.station ? 0 : DASHBOARD_MIN_SAMPLE"
    />
  </XCard>
</template>
