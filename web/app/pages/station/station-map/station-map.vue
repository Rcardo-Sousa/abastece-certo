<script setup lang="ts">
import useStationMapStore from './station-map.store'
import useUserLocationStore from '~/stores/user/user-location.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/**
 * Mapa de postos. Também é o fundo das rotas-modal do posto
 * (detalhe, informar preço, avaliar), que abrem por cima dele.
 */
const store = useStationMapStore()
const preferences = useUserPreferencesStore()
const location = useUserLocationStore()

store.init()

// O melhor custo depende do ponto de referência, do combustível e do veículo.
watch(
  () => [store.anchor, preferences.fuel, preferences.vehicle],
  () => store.findBestValue(),
  { deep: true, immediate: true },
)
</script>

<template>
  <div class="absolute inset-0">
    <StationMapLeaflet
      :stations="store.visibleStations"
      :fuel="preferences.fuel"
      :selected-id="store.selectedId"
      :best-id="store.bestValue?.items[0]?.id ?? null"
      :user="location.user"
      :user-accuracy="location.accuracy"
      :origin="store.anchor"
      :fly-target="store.flyTarget"
      @view-change="store.onViewChange"
      @select="store.goStation($event.id)"
      @user-move="location.setManual"
    />

    <div class="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-col gap-2 p-3 md:max-w-4xl">
      <StationMapSearch class="pointer-events-auto md:max-w-xl" />
      <StationMapFilters class="pointer-events-auto" />
    </div>

    <div
      class="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] flex flex-col items-stretch gap-2 p-3 md:right-auto md:w-[420px]"
      :class="store.selectedId && 'max-md:hidden'"
    >
      <StationMapStatus />
      <StationMapBestValue />
    </div>
  </div>
</template>
