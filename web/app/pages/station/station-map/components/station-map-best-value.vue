<script setup lang="ts">
import { ChevronUp, Navigation, Trophy, X } from 'lucide-vue-next'
import useStationMapStore from '../station-map.store'
import useUserLocationStore from '~/stores/user/user-location.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/**
 * O primeiro do ranking (menor custo real) perto do motorista, sempre à mão.
 * No celular começa recolhido (uma pílula) para o mapa ocupar a tela; tocar abre o card.
 * No computador o card fica sempre aberto.
 */
const store = useStationMapStore()
const preferences = useUserPreferencesStore()
const location = useUserLocationStore()

const isExpanded = ref(false)

const best = computed(() => store.bestValue?.items[0] ?? null)
const savingsText = computed(() => {
  if (!best.value) return null
  return best.value.savings > 0.009
    ? `Economiza ${formatMoney(best.value.savings)} em relação ao posto mais próximo.`
    : 'Também é o posto com preço mais próximo.'
})
</script>

<template>
  <!-- Celular, recolhido: só preço e distância -->
  <button
    v-if="best && !isExpanded"
    type="button"
    class="num pointer-events-auto flex items-center gap-2 self-start rounded-full border border-line bg-surface py-2 pr-3 pl-2.5 text-sm shadow-[0_6px_18px_rgb(30_27_24/0.16)] md:hidden"
    :class="store.bestValueIsLoading && 'opacity-60'"
    aria-label="Ver o posto de melhor custo"
    @click="isExpanded = true"
  >
    <Trophy :size="18" class="text-buriti" aria-hidden="true" />
    <span class="font-bold text-buriti">Melhor custo</span>
    <strong>{{ formatPrice(best.price, preferences.fuel) }}</strong>
    <span class="text-ink-muted">· {{ formatDistance(best.distanceMeters) }}</span>
    <ChevronUp :size="16" class="text-ink-muted" aria-hidden="true" />
  </button>

  <section
    class="pointer-events-auto relative rounded-(--radius-card) border border-line bg-surface p-3 shadow-[0_6px_18px_rgb(30_27_24/0.16)]"
    :class="[store.bestValueIsLoading && 'opacity-60', best && !isExpanded && 'max-md:hidden']"
    aria-live="polite"
    aria-labelledby="best-title"
  >
    <template v-if="best">
      <button
        type="button"
        class="absolute -top-3 right-3 rounded-full border border-line bg-surface p-1 text-ink-muted shadow md:hidden"
        aria-label="Recolher"
        @click="isExpanded = false"
      >
        <X :size="16" aria-hidden="true" />
      </button>
      <div class="flex items-start gap-3">
        <button type="button" class="min-w-0 flex-1 text-left" @click="store.goStation(best.id)">
          <h2 id="best-title" class="truncate text-lg leading-tight font-bold">{{ stationLabel(best) }}</h2>
          <p class="num text-sm text-ink-muted">
            <strong class="text-base text-ink">{{ formatPrice(best.price, preferences.fuel) }}</strong>
            · <span class="font-bold text-buriti">melhor custo</span> · {{ formatDistance(best.distanceMeters) }}
            {{ location.hasUser ? 'de você' : 'do centro' }}
          </p>
          <p class="text-sm text-ink-muted">{{ savingsText }}</p>
        </button>
        <XButton
          :href="routeLinks(best.lat, best.lng).google"
          :icon="Navigation"
          label="Rota"
          size="lg"
          class="shrink-0"
        />
      </div>
      <NuxtLink :to="{ name: 'ranking-list' }" class="mt-2 block text-sm font-bold text-laterite underline">
        Ver o ranking completo e como calculamos
      </NuxtLink>
    </template>
    <p v-else-if="store.bestValueError" id="best-title" class="text-sm text-ink-muted">
      Não foi possível calcular o melhor custo agora.
    </p>
    <template v-else-if="store.bestValue && !store.bestValueIsLoading">
      <h2 id="best-title" class="font-bold">Sem preço recente de {{ FUEL_LABELS[preferences.fuel] }} por aqui</h2>
      <p class="text-sm text-ink-muted">
        Nenhum posto num raio de 5 km tem preço dos últimos 15 dias. Abra um posto e informe o preço.
      </p>
    </template>
    <p v-else id="best-title" class="text-sm text-ink-muted">Calculando o melhor custo…</p>
  </section>
</template>
