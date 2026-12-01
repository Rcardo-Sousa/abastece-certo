<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import { ref } from 'vue'

import { ApiError } from '@/services/api'
import { formatRating } from '@/services/format'
import { rateStation } from '@/services/stations'
import type { Station, StationRating } from '@/services/types'

/** Nota de 1 a 5 estrelas, dentro do painel do posto. Um toque envia. */
const props = defineProps<{ station: Station }>()
const emit = defineEmits<{ cancel: []; rated: [rating: StationRating] }>()

const LABELS = ['Péssimo', 'Ruim', 'Regular', 'Bom', 'Ótimo']

const hovered = ref(0)
const sending = ref(false)
const error = ref<string | null>(null)

async function rate(stars: number) {
  error.value = null
  sending.value = true
  try {
    emit('rated', await rateStation(props.station.id, stars))
  } catch (e) {
    error.value =
      e instanceof ApiError && e.status === 429
        ? 'Muitos envios seguidos. Tente de novo em alguns minutos.'
        : 'Não foi possível enviar agora. Tente de novo.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section class="flex flex-col gap-3" aria-labelledby="rate-title">
    <h3 id="rate-title" class="text-lg font-bold">Como foi abastecer aqui?</h3>
    <p class="text-sm text-ink-muted">
      Atendimento, bomba certa, combustível. Hoje: {{ formatRating(station.rating) }}.
    </p>
    <div class="flex justify-center gap-1" role="group" aria-label="Nota" @mouseleave="hovered = 0">
      <button
        v-for="stars in 5"
        :key="stars"
        type="button"
        class="grid size-12 place-items-center rounded-full transition-transform duration-150 hover:scale-110 disabled:opacity-60"
        :aria-label="`${stars} ${stars === 1 ? 'estrela' : 'estrelas'}: ${LABELS[stars - 1]}`"
        :disabled="sending"
        @mouseenter="hovered = stars"
        @focus="hovered = stars"
        @click="rate(stars)"
      >
        <Star
          :size="34"
          :stroke-width="1.75"
          :class="stars <= hovered ? 'fill-gold text-laterite-deep' : 'text-stone'"
          aria-hidden="true"
        />
      </button>
    </div>
    <p class="h-5 text-center text-sm font-bold text-ink-muted" aria-live="polite">{{ LABELS[hovered - 1] ?? '' }}</p>
    <p v-if="error" class="text-sm font-bold text-danger" role="alert">{{ error }}</p>
    <button type="button" class="h-12 rounded-(--radius-card) border-2 border-line font-bold" @click="emit('cancel')">
      Cancelar
    </button>
  </section>
</template>
