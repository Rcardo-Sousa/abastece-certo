<script setup lang="ts">
import useDashboardOverviewStore from '../dashboard-overview.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Título e filtros do painel. */
const store = useDashboardOverviewStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <XPageHeader
    title="Painel de preços"
    subtitle="Preços reais de Cuiabá e Várzea Grande: pesquisa semanal da ANP e envios dos motoristas."
  >
    <template #filters>
      <XSegmentedControl
        v-model="store.filters.days"
        :options="DASHBOARD_PERIODS"
        label="Período"
        variant="group"
        @change="store.find()"
      />
      <XSegmentedControl
        v-model="store.filters.city"
        :options="DASHBOARD_CITIES"
        label="Cidade"
        variant="group"
        @change="store.find()"
      />
      <XSelectStation v-model="store.filters.station" @change="store.findStationHistory()" />
      <XSelectFuel v-model="preferences.fuel" class="w-full" @change="store.find()" />
    </template>
  </XPageHeader>
</template>
