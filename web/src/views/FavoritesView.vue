<script setup lang="ts">
import { MapPinned, Navigation, Star, TrendingDown } from 'lucide-vue-next'
import { computed, ref, shallowRef, watch } from 'vue'
import { RouterLink } from 'vue-router'

import FuelPicker from '@/components/common/FuelPicker.vue'
import { useLocation } from '@/composables/location'
import { useFavorites, useFuel } from '@/composables/preferences'
import {
  distanceBetween,
  formatDay,
  formatDistance,
  formatPrice,
  FUEL_LABELS,
  priceAge,
  priceFor,
  routeLinks,
  stationLabel,
} from '@/services/format'
import { fetchDrops } from '@/services/insights'
import { fetchStationsByIds } from '@/services/stations'
import type { PriceDrop, Station } from '@/services/types'

const fuel = useFuel()
const location = useLocation()
const { ids, toggle } = useFavorites()

const stations = shallowRef<Station[]>([])
const drops = shallowRef<PriceDrop[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

watch(
  () => [...ids.value],
  async (list) => {
    if (list.length === 0) {
      stations.value = []
      drops.value = []
      return
    }
    loading.value = true
    error.value = null
    try {
      const [s, d] = await Promise.all([fetchStationsByIds(list), fetchDrops(30, list)])
      // Mantém a ordem em que foram salvos.
      stations.value = list.map((id) => s.find((x) => x.id === id)).filter((x): x is Station => Boolean(x))
      drops.value = d
    } catch {
      error.value = 'Não foi possível carregar seus favoritos.'
    } finally {
      loading.value = false
    }
  },
  { immediate: true },
)

const dropFor = (id: string) => drops.value.find((d) => d.id === id && d.fuel === fuel.value)
const rows = computed(() =>
  stations.value.map((station) => ({
    station,
    price: priceFor(station, fuel.value),
    drop: dropFor(station.id),
    distance: location.user.value ? distanceBetween(location.user.value, station) : null,
  })),
)
</script>

<template>
  <div class="h-full overflow-y-auto">
    <div class="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
      <header class="flex flex-col gap-1">
        <h1 class="text-3xl font-bold">Favoritos</h1>
        <p class="text-ink-muted">Os postos onde você costuma abastecer, salvos neste aparelho.</p>
      </header>

      <FuelPicker v-if="ids.length" v-model="fuel" />

      <p v-if="error" class="rounded-(--radius-card) bg-danger px-3 py-2 font-bold text-white" role="alert">{{ error }}</p>

      <section
        v-if="ids.length === 0"
        class="flex flex-col items-start gap-3 rounded-(--radius-card) border border-line bg-surface p-5"
        aria-labelledby="empty-title"
      >
        <h2 id="empty-title" class="text-lg font-bold">Nenhum posto salvo ainda</h2>
        <p class="text-ink-muted">
          No mapa, abra um posto e toque na
          <Star :size="16" class="inline align-[-2px] text-ink" aria-label="estrela" />
          para salvar. Aqui você vê o preço atual de cada um e avisamos quando algum baixar.
        </p>
        <RouterLink to="/" class="flex h-11 items-center rounded-(--radius-card) bg-laterite px-4 font-bold text-white hover:bg-laterite-deep">
          Ir para o mapa
        </RouterLink>
      </section>

      <ul v-else class="flex flex-col gap-2" :class="loading && 'opacity-60'">
        <li v-for="row in rows" :key="row.station.id" class="rounded-(--radius-card) border border-line bg-surface p-3">
          <div class="flex items-start gap-3">
            <div class="min-w-0 flex-1">
              <h2 class="truncate text-lg font-bold">{{ stationLabel(row.station) }}</h2>
              <p class="num text-sm text-ink-muted">
                {{ [row.station.address, row.station.city].filter(Boolean).join(' · ') }}
                <template v-if="row.distance !== null"> · {{ formatDistance(row.distance) }}</template>
              </p>
            </div>
            <button
              type="button"
              class="grid size-11 shrink-0 place-items-center rounded-full hover:bg-stone-soft"
              aria-label="Remover dos favoritos"
              @click="toggle(row.station.id)"
            >
              <Star :size="22" class="fill-gold text-laterite-deep" aria-hidden="true" />
            </button>
          </div>

          <p class="mt-2">
            <template v-if="row.price">
              <strong class="num text-2xl">{{ formatPrice(row.price.value, fuel) }}</strong>
              <span class="ml-2 text-sm text-ink-muted">{{ FUEL_LABELS[fuel] }} · {{ priceAge(row.price) }}</span>
            </template>
            <span v-else class="text-sm text-ink-muted">Sem preço recente de {{ FUEL_LABELS[fuel].toLowerCase() }}.</span>
          </p>
          <p
            v-if="row.drop"
            class="num mt-2 inline-flex items-center gap-1.5 rounded-(--radius-card) bg-buriti-soft px-3 py-1 text-sm font-bold text-buriti"
          >
            <TrendingDown :size="16" aria-hidden="true" />
            Baixou {{ formatPrice(-row.drop.diff) }} desde {{ formatDay(row.drop.previousOn) }}
          </p>

          <div class="mt-3 flex gap-2">
            <a
              :href="routeLinks(row.station.lat, row.station.lng).google"
              target="_blank"
              rel="noopener"
              class="flex h-11 items-center gap-1.5 rounded-(--radius-card) bg-laterite px-3.5 text-sm font-bold text-white hover:bg-laterite-deep"
            >
              <Navigation :size="15" aria-hidden="true" /> Rota
            </a>
            <RouterLink
              :to="{ path: '/', query: { posto: row.station.id } }"
              class="flex h-11 items-center gap-1.5 rounded-(--radius-card) border-2 border-line px-3.5 text-sm font-bold hover:border-ink"
            >
              <MapPinned :size="15" aria-hidden="true" /> Ver no mapa
            </RouterLink>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
