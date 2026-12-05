<script setup lang="ts">
import useStationDetailStore from '../station-detail.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Posição do posto entre os vizinhos com preço do combustível escolhido. */
const store = useStationDetailStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <section
    v-if="store.comparison"
    aria-labelledby="compare-title"
    class="rounded-(--radius-card) border border-line bg-surface p-3"
  >
    <h3 id="compare-title" class="font-bold">{{ FUEL_LABELS[preferences.fuel] }} perto daqui</h3>
    <p v-if="store.comparison.rank === 1" class="mt-1 text-sm">
      <strong class="text-buriti">O mais barato</strong> entre {{ store.comparison.total }} postos com preço num raio de
      {{ formatDistance(store.comparison.radius) }}.
    </p>
    <p v-else class="mt-1 text-sm">
      <strong class="num">{{ store.comparison.rank }}º</strong> mais barato de {{ store.comparison.total }} postos num
      raio de {{ formatDistance(store.comparison.radius) }}. O mais barato é
      <button
        type="button"
        class="font-bold text-laterite underline"
        @click="store.goStation(store.comparison.cheapest.id)"
      >
        {{ store.comparison.cheapest.name ?? 'Posto sem nome' }}</button>,
      <span class="num font-bold">{{ formatPrice(store.comparison.cheapest.value) }}</span>, a
      <span class="num">{{ formatDistance(store.comparison.cheapest.distanceMeters) }}</span> daqui.
    </p>
  </section>
</template>
