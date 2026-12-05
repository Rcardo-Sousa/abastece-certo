<script setup lang="ts">
import useStationPriceReportStore from '../station-price-report.store'

/** Formulário: combustível, "continua esse valor" e o preço digitado. */
const store = useStationPriceReportStore()
const input = useTemplateRef<HTMLInputElement>('input')

onMounted(() => input.value?.focus())

const submitLabel = computed(() => {
  if (store.isLoading) return 'Enviando…'
  return store.warning ? 'Sim, enviar' : 'Enviar preço'
})
</script>

<template>
  <form class="flex flex-col gap-4" aria-labelledby="report-title" @submit.prevent="store.goConfirm()">
    <h3 id="report-title" class="text-lg font-bold">Quanto está na bomba?</h3>

    <fieldset>
      <legend class="mb-2 text-sm font-bold">Combustível</legend>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="fuel in FUEL_ORDER"
          :key="fuel"
          class="cursor-pointer rounded-(--radius-card) border-2 px-3.5 py-2 text-sm font-bold has-focus-visible:outline-3 has-focus-visible:outline-laterite"
          :class="store.form.fuel === fuel ? 'border-ink bg-ink text-white' : 'border-line bg-surface hover:border-ink'"
        >
          <input v-model="store.form.fuel" type="radio" name="fuel" :value="fuel" class="sr-only" />
          {{ FUEL_SHORT_LABELS[fuel] }}
        </label>
      </div>
    </fieldset>

    <div
      v-if="store.current"
      class="flex items-center justify-between gap-3 rounded-(--radius-card) border border-line bg-surface px-3 py-2.5 text-sm"
    >
      <span>
        Atual: <strong class="num">{{ formatPrice(store.current.value, store.current.fuel) }}</strong>
        <span class="block text-ink-muted">{{ priceAge(store.current) }}</span>
      </span>
      <XButton
        variant="outline"
        label="Continua esse valor"
        class="shrink-0"
        :disabled="store.isLoading"
        @click="store.goConfirmCurrent()"
      />
    </div>

    <div>
      <label class="mb-2 block text-sm font-bold" for="report-value">
        Preço {{ store.form.fuel === FuelEnum.GNV ? '(R$/m³)' : '(R$/litro)' }}
      </label>
      <div
        class="flex h-14 items-center rounded-(--radius-card) border-2 border-line bg-surface px-3 focus-within:border-laterite"
      >
        <span class="text-ink-muted">R$</span>
        <input
          id="report-value"
          ref="input"
          v-model="store.text"
          inputmode="decimal"
          autocomplete="off"
          placeholder="6,49"
          class="num w-full bg-transparent px-2 text-xl font-bold outline-none"
        />
      </div>
    </div>

    <p v-if="store.error" class="text-sm font-bold text-danger" role="alert">{{ store.error }}</p>
    <p v-else-if="store.warning" class="text-sm font-bold text-laterite-deep" role="alert">{{ store.warning }}</p>

    <div class="grid grid-cols-2 gap-3">
      <XButton variant="ghost" size="lg" label="Cancelar" @click="store.goClose()" />
      <XButton type="submit" size="lg" :label="submitLabel" :disabled="store.isLoading" />
    </div>
    <p class="text-sm text-ink-muted">Aparece para todos como “motorista”, com a hora do envio.</p>
  </form>
</template>
