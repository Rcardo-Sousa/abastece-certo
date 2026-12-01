<script setup lang="ts">
import { Navigation } from 'lucide-vue-next'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { formatDistance, formatMoney, formatPrice, FUEL_LABELS, routeLinks, stationLabel } from '@/services/format'
import type { Fuel, RankingResult } from '@/services/types'

/** O primeiro do ranking (menor custo real) perto do motorista, sempre à mão. */
const props = defineProps<{
  ranking: RankingResult | null
  fuel: Fuel
  fromUser: boolean
  loading: boolean
  error: boolean
}>()
const emit = defineEmits<{ open: [stationId: string] }>()

const best = computed(() => props.ranking?.items[0] ?? null)
const savingsText = computed(() => {
  const b = best.value
  if (!b) return null
  if (b.savings > 0.009) return `Economiza ${formatMoney(b.savings)} em relação ao posto mais próximo.`
  return 'Também é o posto com preço mais próximo.'
})
</script>

<template>
  <section
    class="rounded-(--radius-card) border border-line bg-surface p-3 shadow-[0_6px_18px_rgb(30_27_24/0.16)]"
    :class="loading && 'opacity-60'"
    aria-live="polite"
    aria-labelledby="best-title"
  >
    <template v-if="best">
      <div class="flex items-start gap-3">
        <button type="button" class="min-w-0 flex-1 text-left" @click="emit('open', best.id)">
          <h2 id="best-title" class="truncate text-lg leading-tight font-bold">{{ stationLabel(best) }}</h2>
          <p class="num text-sm text-ink-muted">
            <strong class="text-base text-ink">{{ formatPrice(best.price, fuel) }}</strong>
            · <span class="font-bold text-buriti">melhor custo</span>
            · {{ formatDistance(best.distanceMeters) }} {{ fromUser ? 'de você' : 'do centro' }}
          </p>
          <p class="text-sm text-ink-muted">{{ savingsText }}</p>
        </button>
        <a
          :href="routeLinks(best.lat, best.lng).google"
          target="_blank"
          rel="noopener"
          class="flex h-12 shrink-0 items-center gap-1.5 rounded-(--radius-card) bg-laterite px-4 font-bold text-white hover:bg-laterite-deep"
        >
          <Navigation :size="17" aria-hidden="true" />
          Rota
        </a>
      </div>
      <RouterLink to="/ranking" class="mt-2 block text-sm font-bold text-laterite underline">
        Ver o ranking completo e como calculamos
      </RouterLink>
    </template>
    <p v-else-if="error" id="best-title" class="text-sm text-ink-muted">
      Não foi possível calcular o melhor custo agora.
    </p>
    <template v-else-if="ranking && !loading">
      <h2 id="best-title" class="font-bold">Sem preço recente de {{ FUEL_LABELS[fuel] }} por aqui</h2>
      <p class="text-sm text-ink-muted">
        Nenhum posto num raio de 5 km tem preço dos últimos 15 dias. Abra um posto e informe o preço.
      </p>
    </template>
    <p v-else id="best-title" class="text-sm text-ink-muted">Calculando o melhor custo…</p>
  </section>
</template>
