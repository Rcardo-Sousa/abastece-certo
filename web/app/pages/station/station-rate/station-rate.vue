<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import useStationRateStore from './station-rate.store'

const store = useStationRateStore()
store.init()

useHead({ title: () => `Avaliar · ${store.title}` })

const LABELS = ['Péssimo', 'Ruim', 'Regular', 'Bom', 'Ótimo']
/** Estrela sob o mouse/foco (só visual). */
const hovered = ref(0)
</script>

<template>
  <XModal :label="`Avaliar ${store.title}`" @close="store.goClose()">
    <XModalHeader :title="store.title" back @close="store.goClose()">
      <p class="mt-0.5 text-sm text-ink-muted">Avaliar</p>
    </XModalHeader>
    <XModalBody>
      <section class="flex flex-col gap-3" aria-labelledby="rate-title">
        <h3 id="rate-title" class="text-lg font-bold">Como foi abastecer aqui?</h3>
        <p class="text-sm text-ink-muted">
          Atendimento, bomba certa, combustível.
          <template v-if="store.station">Hoje: {{ formatRating(store.station.rating) }}.</template>
        </p>
        <div class="flex justify-center gap-1" role="group" aria-label="Nota" @mouseleave="hovered = 0">
          <button
            v-for="stars in 5"
            :key="stars"
            type="button"
            class="grid size-12 place-items-center rounded-full transition-transform duration-150 hover:scale-110 disabled:opacity-60"
            :aria-label="`${stars} ${stars === 1 ? 'estrela' : 'estrelas'}: ${LABELS[stars - 1]}`"
            :disabled="store.isLoading"
            @mouseenter="hovered = stars"
            @focus="hovered = stars"
            @click="store.goConfirm(stars)"
          >
            <Star
              :size="34"
              :stroke-width="1.75"
              :class="stars <= hovered ? 'fill-gold text-laterite-deep' : 'text-stone'"
              aria-hidden="true"
            />
          </button>
        </div>
        <p class="h-5 text-center text-sm font-bold text-ink-muted" aria-live="polite">
          {{ LABELS[hovered - 1] ?? '' }}
        </p>
        <p v-if="store.error" class="text-sm font-bold text-danger" role="alert">{{ store.error }}</p>
        <XButton variant="ghost" size="lg" label="Cancelar" @click="store.goClose()" />
      </section>
    </XModalBody>
  </XModal>
</template>
