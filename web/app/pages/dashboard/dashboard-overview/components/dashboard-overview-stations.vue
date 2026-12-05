<script setup lang="ts">
import { ArrowDown } from 'lucide-vue-next'
import useDashboardOverviewStore from '../dashboard-overview.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Último preço de cada posto no período: ordenável, 20 por página (paginação na API). */
const store = useDashboardOverviewStore()
const preferences = useUserPreferencesStore()

const sortModel = computed({
  get: () => store.sort,
  set: (value: DashboardSortEnum) => store.setSort(value),
})

function ariaSort(column: DashboardSortEnum) {
  if (store.sort !== column) return 'none'
  return column === DashboardSortEnum.DATE ? 'descending' : 'ascending'
}
</script>

<template>
  <XCard :title="`${FUEL_LABELS[preferences.fuel]} por posto`">
    <div class="mt-3" :class="store.tableIsLoading && 'opacity-60 transition-opacity'">
      <!-- Celular: uma linha por posto, sem rolagem lateral. -->
      <XSegmentedControl
        v-model="sortModel"
        :options="DASHBOARD_SORT_COLUMNS"
        label="Ordenar por"
        class="mb-2 sm:hidden"
      />
      <ul class="divide-y divide-line sm:hidden">
        <li v-for="row in store.tableRows" :key="row.id" class="py-2.5">
          <div class="flex items-baseline justify-between gap-3">
            <NuxtLink
              :to="{ name: 'station-detail', params: { stationId: row.id } }"
              class="min-w-0 font-bold hover:text-laterite hover:underline"
            >
              {{ row.name ?? 'Posto sem nome' }}
            </NuxtLink>
            <span class="num shrink-0 font-bold">{{ formatPrice(row.value, preferences.fuel) }}</span>
          </div>
          <p class="num text-sm text-ink-muted">
            {{ formatDay(row.collectedOn) }} · {{ row.city ?? '—' }} · {{ PRICE_SOURCE_LABELS[row.source] }}
          </p>
        </li>
        <li v-if="store.tableHasData && store.tableRows.length === 0" class="py-4 text-ink-muted">
          Nenhum posto com preço deste combustível no período.
        </li>
      </ul>

      <div class="hidden overflow-x-auto sm:block">
        <table class="w-full min-w-[520px] text-left">
          <thead>
            <tr class="border-b-2 border-ink text-sm">
              <th
                v-for="column in DASHBOARD_SORT_COLUMNS"
                :key="column.value"
                scope="col"
                class="py-2 pr-3"
                :aria-sort="ariaSort(column.value)"
              >
                <button
                  type="button"
                  class="inline-flex items-center gap-1 font-bold"
                  @click="store.setSort(column.value)"
                >
                  {{ column.label }}
                  <ArrowDown v-if="store.sort === column.value" :size="14" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" class="py-2 pr-3 font-bold">Cidade</th>
              <th scope="col" class="py-2 font-bold">Fonte</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in store.tableRows" :key="row.id" class="border-b border-line">
              <td class="py-2 pr-3">
                <NuxtLink
                  :to="{ name: 'station-detail', params: { stationId: row.id } }"
                  class="font-bold hover:text-laterite hover:underline"
                >
                  {{ row.name ?? 'Posto sem nome' }}
                </NuxtLink>
                <span v-if="row.brand && row.brand !== row.name" class="block text-sm text-ink-muted">{{
                  row.brand
                }}</span>
              </td>
              <td class="num py-2 pr-3 font-bold">{{ formatPrice(row.value, preferences.fuel) }}</td>
              <td class="num py-2 pr-3">{{ formatDay(row.collectedOn) }}</td>
              <td class="py-2 pr-3">{{ row.city ?? '—' }}</td>
              <td class="py-2">{{ PRICE_SOURCE_LABELS[row.source] }}</td>
            </tr>
            <tr v-if="store.tableHasData && store.tableRows.length === 0">
              <td colspan="5" class="py-4 text-ink-muted">Nenhum posto com preço deste combustível no período.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <XTablePaginate
        :page="store.tablePage"
        :total-pages="store.tableTotalPages"
        :total="store.tableTotal"
        item-label="postos"
        @change="store.goTablePage"
      />
    </div>
  </XCard>
</template>
