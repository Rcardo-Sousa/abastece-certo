<script setup lang="ts">
import { Bike, Car } from 'lucide-vue-next'
import useRankingListStore from '../ranking-list.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Veículo do motorista: entra no custo real (consumo e quanto abastece). Fica salvo no aparelho. */
const store = useRankingListStore()
const preferences = useUserPreferencesStore()

const kindOptions = Object.values(VehicleKindEnum).map((kind) => ({ value: kind, label: VEHICLE_LABELS[kind] }))
const ICONS = { [VehicleKindEnum.MOTO]: Bike, [VehicleKindEnum.CARRO]: Car }

const kind = computed({
  get: () => preferences.vehicle.kind,
  set: (value: VehicleKindEnum) => preferences.setVehicleKind(value),
})

function update(field: 'kmPerLiter' | 'liters', event: Event) {
  preferences.setVehicleField(field, Number((event.target as HTMLInputElement).value.replace(',', '.')))
  store.find()
}
</script>

<template>
  <fieldset class="flex flex-wrap items-end gap-3">
    <legend class="mb-2 text-sm font-bold">Seu veículo</legend>
    <XSegmentedControl v-model="kind" :options="kindOptions" label="Tipo de veículo" @change="store.find()">
      <template #option="{ option }">
        <span class="flex items-center gap-2 text-base">
          <component :is="ICONS[option.value]" :size="18" aria-hidden="true" />
          {{ option.label }}
        </span>
      </template>
    </XSegmentedControl>
    <label class="flex flex-col gap-1 text-sm font-bold">
      Faz (km/l)
      <input
        :value="preferences.vehicle.kmPerLiter"
        inputmode="decimal"
        class="num h-11 w-24 rounded-(--radius-card) border-2 border-line bg-surface px-3 text-base outline-none focus:border-laterite"
        @change="update('kmPerLiter', $event)"
      />
    </label>
    <label class="flex flex-col gap-1 text-sm font-bold">
      Abastece (litros)
      <input
        :value="preferences.vehicle.liters"
        inputmode="decimal"
        class="num h-11 w-24 rounded-(--radius-card) border-2 border-line bg-surface px-3 text-base outline-none focus:border-laterite"
        @change="update('liters', $event)"
      />
    </label>
  </fieldset>
</template>
