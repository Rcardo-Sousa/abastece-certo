<script setup lang="ts">
import { Bike, Car } from 'lucide-vue-next'

import { VEHICLE_PRESETS, useVehicle, type Vehicle } from '@/composables/preferences'

/** Veículo do motorista: entra no custo real (consumo e quanto abastece). Fica salvo no aparelho. */
const vehicle = useVehicle()

function choose(kind: Vehicle['kind']) {
  vehicle.value = { ...VEHICLE_PRESETS[kind] }
}

function update(field: 'kmPerLiter' | 'liters', raw: string, min: number, max: number) {
  const value = Number(raw.replace(',', '.'))
  if (Number.isFinite(value) && value >= min && value <= max) vehicle.value = { ...vehicle.value, [field]: value }
}
</script>

<template>
  <fieldset class="flex flex-wrap items-end gap-3">
    <legend class="mb-2 text-sm font-bold">Seu veículo</legend>
    <div class="flex gap-2" role="radiogroup" aria-label="Tipo de veículo">
      <button
        v-for="kind in (['moto', 'carro'] as const)"
        :key="kind"
        type="button"
        role="radio"
        :aria-checked="vehicle.kind === kind"
        class="flex h-11 items-center gap-2 rounded-(--radius-card) border-2 px-4 font-bold"
        :class="vehicle.kind === kind ? 'border-ink bg-ink text-white' : 'border-line bg-surface hover:border-ink'"
        @click="choose(kind)"
      >
        <component :is="kind === 'moto' ? Bike : Car" :size="18" aria-hidden="true" />
        {{ kind === 'moto' ? 'Moto' : 'Carro' }}
      </button>
    </div>
    <label class="flex flex-col gap-1 text-sm font-bold">
      Faz (km/l)
      <input
        :value="vehicle.kmPerLiter"
        inputmode="decimal"
        class="num h-11 w-24 rounded-(--radius-card) border-2 border-line bg-surface px-3 text-base outline-none focus:border-laterite"
        @change="update('kmPerLiter', ($event.target as HTMLInputElement).value, 3, 80)"
      />
    </label>
    <label class="flex flex-col gap-1 text-sm font-bold">
      Abastece (litros)
      <input
        :value="vehicle.liters"
        inputmode="decimal"
        class="num h-11 w-24 rounded-(--radius-card) border-2 border-line bg-surface px-3 text-base outline-none focus:border-laterite"
        @change="update('liters', ($event.target as HTMLInputElement).value, 1, 100)"
      />
    </label>
  </fieldset>
</template>
