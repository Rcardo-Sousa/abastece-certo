<script setup lang="ts">
import { MapPinned, Navigation, Star, TrendingDown } from 'lucide-vue-next'
import type { PriceDropsItem } from '~/services/price/price-drops.service'
import type { Station, StationPrice } from '~/services/station/station.model'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'
import useFavoriteListStore from '../favorite-list.store'

/** Um posto favorito: preço atual, aviso de queda, rota e "ver no mapa". */
defineProps<{
  station: Station
  price: StationPrice | null
  drop?: PriceDropsItem
  distance: number | null
}>()

const store = useFavoriteListStore()
const preferences = useUserPreferencesStore()
</script>

<template>
  <li class="rounded-(--radius-card) border border-line bg-surface p-3">
    <div class="flex items-start gap-3">
      <div class="min-w-0 flex-1">
        <h2 class="truncate text-lg font-bold">{{ stationLabel(station) }}</h2>
        <p class="num text-sm text-ink-muted">
          {{ [station.address, station.city].filter(Boolean).join(' · ') }}
          <template v-if="distance !== null"> · {{ formatDistance(distance) }}</template>
        </p>
      </div>
      <XButtonIcon :icon="Star" label="Remover dos favoritos" @click="store.toggleFavorite(station.id)">
        <Star :size="22" class="fill-gold text-laterite-deep" aria-hidden="true" />
      </XButtonIcon>
    </div>

    <p class="mt-2">
      <template v-if="price">
        <strong class="num text-2xl">{{ formatPrice(price.value, preferences.fuel) }}</strong>
        <span class="ml-2 text-sm text-ink-muted">{{ FUEL_LABELS[preferences.fuel] }} · {{ priceAge(price) }}</span>
      </template>
      <span v-else class="text-sm text-ink-muted"
        >Sem preço recente de {{ FUEL_LABELS[preferences.fuel].toLowerCase() }}.</span
      >
    </p>
    <p
      v-if="drop"
      class="num mt-2 inline-flex items-center gap-1.5 rounded-(--radius-card) bg-buriti-soft px-3 py-1 text-sm font-bold text-buriti"
    >
      <TrendingDown :size="16" aria-hidden="true" />
      Baixou {{ formatPrice(-drop.diff) }} desde {{ formatDay(drop.previousOn) }}
    </p>

    <div class="mt-3 flex gap-2">
      <XButton :href="routeLinks(station.lat, station.lng).google" :icon="Navigation" label="Rota" />
      <XButton
        variant="ghost"
        :to="{ name: 'station-detail', params: { stationId: station.id } }"
        :icon="MapPinned"
        label="Ver no mapa"
      />
    </div>
  </li>
</template>
