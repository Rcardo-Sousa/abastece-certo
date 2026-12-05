<script setup lang="ts">
/** Escolha do combustível: chips de toque grande, rolagem lateral no celular. */
const model = defineModel<FuelEnum>({ required: true })
withDefaults(defineProps<{ label?: string }>(), { label: 'Combustível' })
const emit = defineEmits<{ change: [fuel: FuelEnum] }>()

const options = FUEL_ORDER.map((fuel) => ({ value: fuel, label: FUEL_SHORT_LABELS[fuel] }))
</script>

<template>
  <XSegmentedControl v-model="model" :options="options" :label="label" @change="emit('change', $event)" />
</template>
