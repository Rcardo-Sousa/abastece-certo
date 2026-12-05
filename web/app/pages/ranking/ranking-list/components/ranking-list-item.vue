<script setup lang="ts">
import { MapPinned, Navigation } from 'lucide-vue-next'
import type { RankingItem } from '~/services/ranking/ranking.service'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Uma posição do ranking. O número em destaque é o custo real, não o preço da bomba. */
const props = defineProps<{ item: RankingItem }>()
const preferences = useUserPreferencesStore()

const isFirst = computed(() => props.item.rank === 1)
const savingsClass = computed(() => {
  if (props.item.savings > 0.009) return 'text-buriti'
  if (props.item.savings < -0.009) return 'text-laterite-deep'
  return 'text-ink-muted'
})
</script>

<template>
  <li
    class="grid grid-cols-[2.5rem_1fr] gap-x-3 rounded-(--radius-card) border bg-surface p-3"
    :class="isFirst ? 'border-buriti' : 'border-line'"
  >
    <span
      class="num grid size-10 place-items-center rounded-full text-lg font-bold"
      :class="isFirst ? 'bg-buriti text-white' : 'bg-stone-soft text-ink'"
      :aria-label="`${item.rank}º lugar`"
    >
      {{ item.rank }}
    </span>
    <div class="min-w-0">
      <div class="grid grid-cols-[1fr_auto] items-start gap-x-3">
        <h3 class="line-clamp-2 text-lg leading-tight font-bold">{{ stationLabel(item) }}</h3>
        <p class="num text-right">
          <span class="block text-xl leading-tight font-bold">{{ formatMoney(item.totalCost) }}</span>
          <strong class="block text-sm" :class="savingsClass">{{ savingsLabel(item.savings) }}</strong>
        </p>
      </div>
      <p class="num mt-1 text-sm text-ink-muted">
        <strong class="text-ink">{{ formatPrice(item.price, preferences.fuel) }}</strong> na bomba ·
        {{ formatDistance(item.distanceMeters) }} · {{ item.city ?? '' }}
      </p>
      <p class="num text-sm text-ink-muted">
        {{ formatMoney(item.fillCost) }} + {{ formatMoney(item.tripCost) }} de trajeto ·
        {{ item.source === PriceSourceEnum.ANP ? 'ANP' : 'motorista' }}, {{ formatDay(item.collectedOn) }}
        <template v-if="item.confidence === RankingConfidenceEnum.MEDIA"> (há {{ item.ageDays }} dias)</template>
      </p>
      <div class="mt-2 flex gap-2">
        <XButton :href="routeLinks(item.lat, item.lng).google" :icon="Navigation" label="Rota" />
        <XButton
          variant="ghost"
          :to="{ name: 'station-detail', params: { stationId: item.id } }"
          :icon="MapPinned"
          label="Ver no mapa"
        />
      </div>
    </div>
  </li>
</template>
