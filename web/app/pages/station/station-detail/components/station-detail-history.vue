<script setup lang="ts">
import useStationDetailStore from '../station-detail.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Preço do combustível escolhido neste posto nos últimos 6 meses. */
const store = useStationDetailStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <section aria-labelledby="history-title" class="flex flex-col gap-2">
    <h3 id="history-title" class="font-bold">{{ FUEL_LABELS[preferences.fuel] }} nos últimos 6 meses</h3>
    <XChartPriceHistory
      :points="store.historyPoints"
      :title="`Preço da ${FUEL_LABELS[preferences.fuel]} em ${store.title}`"
      :height="170"
    />
  </section>
</template>
