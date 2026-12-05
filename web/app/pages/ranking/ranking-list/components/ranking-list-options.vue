<script setup lang="ts">
import { LocateFixed } from 'lucide-vue-next'
import useRankingListStore from '../ranking-list.store'
import useUserLocationStore from '~/stores/user/user-location.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Combustível, veículo e raio. Cada mudança refaz o ranking. */
const store = useRankingListStore()
const preferences = useUserPreferencesStore()
const location = useUserLocationStore()

const radiusOptions = RANKING_RADII_METERS.map((radius) => ({ value: radius, label: formatDistance(radius) }))
</script>

<template>
  <XCard class="flex flex-col gap-4" aria-label="Opções do ranking">
    <XSelectFuel v-model="preferences.fuel" @change="store.find()" />
    <RankingListVehicle />
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-sm font-bold">Raio</span>
      <XSegmentedControl v-model="store.filters.radius" :options="radiusOptions" label="Raio" @change="store.find()" />
    </div>
    <p class="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
      <template v-if="location.hasUser">Distâncias a partir da sua localização.</template>
      <template v-else>
        Distâncias a partir do centro do mapa.
        <button
          type="button"
          class="inline-flex items-center gap-1 font-bold text-laterite underline"
          @click="store.goLocate()"
        >
          <LocateFixed :size="15" aria-hidden="true" /> Usar minha localização
        </button>
      </template>
    </p>
  </XCard>
</template>
