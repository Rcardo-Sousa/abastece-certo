<script setup lang="ts">
import useDashboardOverviewStore from '../dashboard-overview.store'

/** Quão atualizados estão os dados: última coleta da ANP e último envio de motorista. */
const store = useDashboardOverviewStore()
</script>

<template>
  <XCard v-if="store.data" title="Atualização dos dados">
    <div class="mt-3 flex flex-col gap-3">
      <XChartMeter label="Preço na semana" :value="store.data.totals.fresh" :total="store.data.totals.stations" />
      <ul class="num flex flex-col gap-1 text-sm text-ink-muted">
        <li>
          Última coleta da ANP:
          <strong class="text-ink">
            {{
              store.data.freshness.lastAnpCollection
                ? formatDay(store.data.freshness.lastAnpCollection)
                : 'nenhuma no período'
            }}
          </strong>
        </li>
        <li>
          Último preço de motorista:
          <strong class="text-ink">
            {{
              store.data.freshness.lastDriverReport
                ? timeAgo(store.data.freshness.lastDriverReport)
                : 'nenhum no período'
            }}
          </strong>
        </li>
        <li>
          No período: <strong class="text-ink">{{ store.data.freshness.anpPrices }}</strong> preços da ANP e
          <strong class="text-ink">{{ store.data.freshness.driverPrices }}</strong> de motoristas.
        </li>
      </ul>
      <p class="text-sm text-ink-muted">
        A ANP pesquisa uma amostra de cerca de 36 postos por semana na região; o resto depende dos motoristas.
      </p>
    </div>
  </XCard>
</template>
