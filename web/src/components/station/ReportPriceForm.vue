<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'

import { ApiError } from '@/services/api'
import {
  formatPrice,
  FUEL_SHORT,
  FUELS,
  isStale,
  isSuspicious,
  MAX_PRICE,
  MIN_PRICE,
  parsePriceInput,
  priceAge,
} from '@/services/format'
import { reportPrice } from '@/services/stations'
import type { Fuel, PriceAverage, Station, StationPrice } from '@/services/types'

/** Informar o preço da bomba, dentro do painel do posto (sem janela modal). */
const props = withDefaults(
  defineProps<{ station: Station; fuel?: Fuel; averages?: PriceAverage[] }>(),
  { fuel: 'gasolina', averages: () => [] },
)
const emit = defineEmits<{ cancel: []; submitted: [price: StationPrice] }>()

const fuel = ref<Fuel>(props.fuel)
const text = ref('')
const sending = ref(false)
const error = ref<string | null>(null)
/** Valor muito longe da média: pede uma segunda confirmação antes de enviar. */
const warning = ref<string | null>(null)
const input = useTemplateRef<HTMLInputElement>('input')

const value = computed(() => parsePriceInput(text.value))
const average = computed(() => props.averages.find((a) => a.fuel === fuel.value)?.average)
/** Preço recente que o posto já tem para o combustível escolhido. */
const current = computed(() => props.station.prices.find((p) => p.fuel === fuel.value && !isStale(p)))

// Mudou o valor ou o combustível: a confirmação anterior não vale mais.
watch([text, fuel], () => (warning.value = null))

onMounted(() => input.value?.focus())

function confirmCurrent() {
  if (!current.value) return
  text.value = String(current.value.value).replace('.', ',')
  void submit(true)
}

async function submit(confirmed = false) {
  error.value = null
  if (value.value === null) {
    error.value = `Digite o preço por litro, entre R$ ${MIN_PRICE} e R$ ${MAX_PRICE}. Ex.: 6,49`
    return
  }
  if (!confirmed && !warning.value && isSuspicious(value.value, average.value)) {
    warning.value =
      `${formatPrice(value.value)} está bem longe da média da região ` +
      `(${formatPrice(average.value!)}). Confere o valor?`
    return
  }
  sending.value = true
  try {
    emit('submitted', await reportPrice(props.station.id, fuel.value, value.value))
  } catch (e) {
    error.value =
      e instanceof ApiError && e.status === 429
        ? 'Muitos envios seguidos. Tente de novo em alguns minutos.'
        : e instanceof ApiError && e.status < 500
          ? e.message
          : 'Não foi possível enviar agora. Tente de novo.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <form class="flex flex-col gap-4" aria-labelledby="report-title" @submit.prevent="submit()">
    <h3 id="report-title" class="text-lg font-bold">Quanto está na bomba?</h3>

    <fieldset>
      <legend class="mb-2 text-sm font-bold">Combustível</legend>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="option in FUELS"
          :key="option"
          class="cursor-pointer rounded-(--radius-card) border-2 px-3.5 py-2 text-sm font-bold has-focus-visible:outline-3 has-focus-visible:outline-laterite"
          :class="fuel === option ? 'border-ink bg-ink text-white' : 'border-line bg-surface hover:border-ink'"
        >
          <input v-model="fuel" type="radio" name="fuel" :value="option" class="sr-only" />
          {{ FUEL_SHORT[option] }}
        </label>
      </div>
    </fieldset>

    <div
      v-if="current"
      class="flex items-center justify-between gap-3 rounded-(--radius-card) border border-line bg-surface px-3 py-2.5 text-sm"
    >
      <span>
        Atual: <strong class="num">{{ formatPrice(current.value, current.fuel) }}</strong>
        <span class="block text-ink-muted">{{ priceAge(current) }}</span>
      </span>
      <button
        type="button"
        class="h-11 shrink-0 rounded-(--radius-card) border-2 border-ink px-4 font-bold"
        :disabled="sending"
        @click="confirmCurrent"
      >
        Continua esse valor
      </button>
    </div>

    <div>
      <label class="mb-2 block text-sm font-bold" for="report-value">
        Preço {{ fuel === 'gnv' ? '(R$/m³)' : '(R$/litro)' }}
      </label>
      <div class="flex h-14 items-center rounded-(--radius-card) border-2 border-line bg-surface px-3 focus-within:border-laterite">
        <span class="text-ink-muted">R$</span>
        <input
          id="report-value"
          ref="input"
          v-model="text"
          inputmode="decimal"
          autocomplete="off"
          placeholder="6,49"
          class="num w-full bg-transparent px-2 text-xl font-bold outline-none"
        />
      </div>
    </div>

    <p v-if="error" class="text-sm font-bold text-danger" role="alert">{{ error }}</p>
    <p v-else-if="warning" class="text-sm font-bold text-laterite-deep" role="alert">{{ warning }}</p>

    <div class="grid grid-cols-2 gap-3">
      <button type="button" class="h-12 rounded-(--radius-card) border-2 border-line font-bold" @click="emit('cancel')">
        Cancelar
      </button>
      <button
        type="submit"
        class="h-12 rounded-(--radius-card) bg-laterite font-bold text-white transition-colors duration-150 hover:bg-laterite-deep disabled:opacity-60"
        :disabled="sending"
      >
        {{ sending ? 'Enviando…' : warning ? 'Sim, enviar' : 'Enviar preço' }}
      </button>
    </div>
    <p class="text-sm text-ink-muted">Aparece para todos como “motorista”, com a hora do envio.</p>
  </form>
</template>
