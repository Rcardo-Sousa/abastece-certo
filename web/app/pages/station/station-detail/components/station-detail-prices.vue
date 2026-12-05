<script setup lang="ts">
import useStationDetailStore from '../station-detail.store'
import usePriceAveragesStore from '~/stores/price/price-averages.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Um preço por combustível, cada um com sua prova: fonte, data e posição na média. */
const store = useStationDetailStore()
const averages = usePriceAveragesStore()
const preferences = useUserPreferencesStore()

const rows = computed(() =>
  sortByFuel(store.station?.prices ?? []).map((price) => {
    const stale = isStale(price)
    const average = averages.averageFor(price.fuel)
    return {
      price,
      stale,
      proof: priceAge(price),
      comparison: stale ? null : compareToAverage(price.value, average),
      cheaper: average !== undefined && price.value - average < -0.009,
    }
  }),
)
const hasRecent = computed(() => (store.station ? hasRecentPrice(store.station) : false))
</script>

<template>
  <section aria-labelledby="prices-title" class="flex flex-col gap-2">
    <h3 id="prices-title" class="font-bold">Preços</h3>
    <p v-if="rows.length === 0" class="rounded-(--radius-card) bg-stone-soft px-3 py-3 text-sm text-ink-muted">
      Nenhum preço nos últimos 30 dias. Quem abastecer aqui pode informar.
    </p>
    <ul v-else class="divide-y divide-line rounded-(--radius-card) border border-line bg-surface">
      <li
        v-for="row in rows"
        :key="row.price.fuel"
        class="grid grid-cols-[1fr_auto] gap-x-3 px-3 py-2.5"
        :class="[row.stale && 'text-ink-muted', row.price.fuel === preferences.fuel && 'bg-gold-soft/60']"
      >
        <span class="font-bold">{{ FUEL_LABELS[row.price.fuel] }}</span>
        <span class="num text-right text-lg leading-tight font-bold">{{
          formatPrice(row.price.value, row.price.fuel)
        }}</span>
        <span class="col-span-2 text-sm text-ink-muted">
          {{ row.proof }}<template v-if="row.stale"> · antigo</template>
          <template v-if="row.comparison">
            · <span :class="row.cheaper ? 'font-bold text-buriti' : ''">{{ row.comparison }}</span>
          </template>
        </span>
      </li>
    </ul>
    <XButton
      :variant="hasRecent ? 'outline' : 'gold'"
      size="lg"
      :label="hasRecent ? 'Informar preço' : 'Sabe o preço? Informe'"
      @click="store.goPriceReport()"
    />
  </section>
</template>
