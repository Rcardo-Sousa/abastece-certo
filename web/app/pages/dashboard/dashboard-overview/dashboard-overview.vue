<script setup lang="ts">
import useDashboardOverviewStore from './dashboard-overview.store'

const store = useDashboardOverviewStore()
store.find()

useHead({ title: 'Painel' })
</script>

<template>
  <XPageContainer width="lg">
    <DashboardOverviewFilters />
    <XAlert v-if="store.error" :text="store.error" />

    <div v-if="store.data" class="flex flex-col gap-6" :class="store.isLoading && 'opacity-60 transition-opacity'">
      <DashboardOverviewSummary />
      <DashboardOverviewHistory />
      <div class="grid gap-6 lg:grid-cols-2">
        <DashboardOverviewFuels class="lg:col-span-2" />
        <DashboardOverviewCities />
        <DashboardOverviewFreshness />
      </div>
      <DashboardOverviewDrops />
      <DashboardOverviewStations />
      <p class="text-sm text-ink-muted">
        Fontes: ANP (Levantamento de Preços de Combustíveis e cadastro de revendedores), OpenStreetMap e motoristas do
        Abastece Certo.
      </p>
    </div>
    <p v-else-if="store.isLoading" class="text-ink-muted">Carregando o painel…</p>
  </XPageContainer>
</template>
