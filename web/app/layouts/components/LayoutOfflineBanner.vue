<script setup lang="ts">
import { WifiOff } from 'lucide-vue-next'
import useLayoutStore from '~/stores/layout/layout.store'

/** Aviso só quando algo está errado: API fora ou aparelho sem internet. */
const layout = useLayoutStore()

onMounted(() => {
  void layout.checkApi()
  window.addEventListener('online', layout.checkApi)
  window.addEventListener('offline', layout.checkApi)
})
onBeforeUnmount(() => {
  window.removeEventListener('online', layout.checkApi)
  window.removeEventListener('offline', layout.checkApi)
})
</script>

<template>
  <p
    v-if="layout.isOffline"
    class="flex shrink-0 items-center gap-2 bg-danger px-4 py-2 text-sm font-bold text-white"
    role="alert"
  >
    <WifiOff :size="16" aria-hidden="true" />
    Sem conexão com o servidor. Os dados podem estar desatualizados.
    <button type="button" class="ml-auto underline" @click="layout.checkApi">Tentar de novo</button>
  </p>
</template>
