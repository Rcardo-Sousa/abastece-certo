<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import useStationDetailStore from '../station-detail.store'

/** Nota média dos motoristas e o botão para avaliar. */
const store = useStationDetailStore()
</script>

<template>
  <section v-if="store.station" aria-labelledby="rating-title" class="flex items-center justify-between gap-3">
    <div>
      <h3 id="rating-title" class="font-bold">Avaliação dos motoristas</h3>
      <p class="num flex items-center gap-1 text-sm text-ink-muted">
        <Star v-if="store.station.rating.count" :size="15" class="fill-gold text-laterite-deep" aria-hidden="true" />
        {{ formatRating(store.station.rating) }}
      </p>
    </div>
    <XButton variant="ghost" label="Avaliar" class="shrink-0" @click="store.goRate()" />
  </section>
</template>
