<script setup lang="ts">
import { computed } from 'vue'

import {
  compareToAverage,
  formatPrice,
  FUEL_LABELS,
  isStale,
  priceAge,
  sortPrices,
} from '@/services/format'
import type { Fuel, PriceAverage, StationPrice } from '@/services/types'

/** Um preço por combustível, cada um com sua prova: fonte, data e posição na média. */
const props = defineProps<{ prices: StationPrice[]; fuel: Fuel; averages: PriceAverage[] }>()

const rows = computed(() =>
  sortPrices(props.prices).map((price) => {
    const stale = isStale(price)
    const average = props.averages.find((a) => a.fuel === price.fuel)?.average
    const diff = average === undefined ? 0 : price.value - average
    return {
      price,
      stale,
      proof: priceAge(price),
      comparison: stale ? null : compareToAverage(price.value, average),
      cheaper: diff < -0.009,
    }
  }),
)
</script>

<template>
  <p v-if="rows.length === 0" class="rounded-(--radius-card) bg-stone-soft px-3 py-3 text-sm text-ink-muted">
    Nenhum preço nos últimos 30 dias. Quem abastecer aqui pode informar.
  </p>
  <ul v-else class="divide-y divide-line rounded-(--radius-card) border border-line bg-surface">
    <li
      v-for="row in rows"
      :key="row.price.fuel"
      class="grid grid-cols-[1fr_auto] gap-x-3 px-3 py-2.5"
      :class="[row.stale && 'text-ink-muted', row.price.fuel === fuel && 'bg-gold-soft/60']"
    >
      <span class="font-bold">{{ FUEL_LABELS[row.price.fuel] }}</span>
      <span class="num text-right text-lg leading-tight font-bold">
        {{ formatPrice(row.price.value, row.price.fuel) }}
      </span>
      <span class="col-span-2 text-sm text-ink-muted">
        {{ row.proof }}<template v-if="row.stale"> · antigo</template>
        <template v-if="row.comparison">
          ·
          <span :class="row.cheaper ? 'font-bold text-buriti' : ''">{{ row.comparison }}</span>
        </template>
      </span>
    </li>
  </ul>
</template>
