<script setup lang="ts">
import { LocateFixed } from 'lucide-vue-next'
import useStationMapStore from '../station-map.store'
import useUserLocationStore from '~/stores/user/user-location.store'

/** Avisos de localização, a pílula de status e o botão "minha localização". */
const store = useStationMapStore()
const location = useUserLocationStore()

// O aviso de localização aproximada pode ser fechado; volta se a pessoa pedir a localização de novo.
const hideRoughAlert = ref(false)
watch(
  () => location.isLocating,
  (locating) => locating && (hideRoughAlert.value = false),
)
</script>

<template>
  <XAlert
    v-if="location.isRough && !hideRoughAlert"
    variant="info"
    class="pointer-events-auto"
    closable
    @close="hideRoughAlert = true"
  >
    Localização aproximada (±{{ location.accuracy?.toLocaleString('pt-BR') }} m). Arraste o ponto azul até onde você
    está.
  </XAlert>
  <div class="flex items-end justify-between gap-2">
    <p
      class="pointer-events-auto num rounded-(--radius-card) px-3 py-1.5 text-sm text-white"
      :class="store.hasError ? 'bg-danger' : 'bg-ink/90'"
      role="status"
    >
      {{ store.statusText }}
    </p>
    <XButtonIcon
      variant="bordered"
      class="pointer-events-auto"
      :icon="LocateFixed"
      :label="location.isLocating ? 'Localizando' : 'Usar minha localização'"
      :disabled="location.isLocating"
      @click="store.goLocate()"
    >
      <LocateFixed :size="22" :class="location.isLocating && 'animate-pulse'" aria-hidden="true" />
    </XButtonIcon>
  </div>
</template>
