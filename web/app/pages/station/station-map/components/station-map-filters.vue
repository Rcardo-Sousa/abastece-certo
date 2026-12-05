<script setup lang="ts">
import useStationMapStore from '../station-map.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Combustível + filtros por preço, numa faixa que rola de lado no celular. */
const store = useStationMapStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <div class="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none]">
    <!-- Celular: combustíveis primeiro. Telas largas: tudo cabe, filtros de preço antes. -->
    <XSelectFuel v-model="preferences.fuel" class="order-1 shrink-0 overflow-visible pb-0 md:order-3" />
    <span class="order-2 h-6 w-px shrink-0 bg-ink/20" aria-hidden="true" />
    <XChipToggle v-model="store.filters.onlyPriced" label="Só com preço" class="order-3 md:order-1" />
    <XChipToggle v-model="store.filters.belowAverage" label="Abaixo da média" class="order-3 md:order-1" />
  </div>
</template>
