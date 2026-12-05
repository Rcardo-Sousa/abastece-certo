<script setup lang="ts">
import { Navigation, Star } from 'lucide-vue-next'
import useStationDetailStore from '../station-detail.store'

/** Rota no Google Maps, Waze e favoritar. */
const store = useStationDetailStore()
const links = computed(() => (store.station ? routeLinks(store.station.lat, store.station.lng) : null))
</script>

<template>
  <div v-if="links" class="grid grid-cols-[1fr_auto_auto] gap-2">
    <XButton :href="links.google" :icon="Navigation" label="Rota" size="lg" />
    <XButton :href="links.waze" variant="outline" label="Waze" size="lg" />
    <button
      type="button"
      class="grid size-12 place-items-center rounded-full border-2"
      :class="store.isFavorite ? 'border-laterite bg-laterite-soft' : 'border-line bg-surface'"
      :aria-pressed="store.isFavorite"
      :aria-label="store.isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'"
      @click="store.toggleFavorite()"
    >
      <Star :size="22" :class="store.isFavorite ? 'fill-gold text-laterite-deep' : 'text-ink'" aria-hidden="true" />
    </button>
  </div>
</template>
