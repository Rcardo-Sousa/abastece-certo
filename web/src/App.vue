<script setup lang="ts">
import { WifiOff } from 'lucide-vue-next'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'

import BrandLogo from '@/components/brand/BrandLogo.vue'
import { NAV_ITEMS } from '@/components/layout/navigation'
import { getHealth } from '@/services/api'

/** Aviso só quando algo está errado: API fora ou sem internet. */
const offline = ref(false)

async function checkApi() {
  offline.value = (await getHealth()) === 'offline'
}

onMounted(() => {
  void checkApi()
  window.addEventListener('online', checkApi)
  window.addEventListener('offline', checkApi)
})
onBeforeUnmount(() => {
  window.removeEventListener('online', checkApi)
  window.removeEventListener('offline', checkApi)
})
</script>

<template>
  <div class="flex h-full flex-col">
    <header class="z-[1100] flex h-14 shrink-0 items-center gap-6 bg-laterite px-4 text-white">
      <RouterLink to="/" class="rounded-md" aria-label="Abastece Certo, ir para o mapa">
        <BrandLogo on-dark />
      </RouterLink>
      <nav class="ml-auto hidden h-full md:flex" aria-label="Principal">
        <RouterLink
          v-for="item in NAV_ITEMS"
          :key="item.to"
          :to="item.to"
          class="flex h-full items-center gap-2 border-b-[3px] border-transparent px-4 font-bold text-white/80 transition-colors duration-150 hover:text-white"
          exact-active-class="!border-gold !text-white"
        >
          <component :is="item.icon" :size="18" aria-hidden="true" />
          {{ item.label }}
        </RouterLink>
      </nav>
    </header>

    <p
      v-if="offline"
      class="flex shrink-0 items-center gap-2 bg-danger px-4 py-2 text-sm font-bold text-white"
      role="alert"
    >
      <WifiOff :size="16" aria-hidden="true" />
      Sem conexão com o servidor. Os dados podem estar desatualizados.
      <button type="button" class="ml-auto underline" @click="checkApi">Tentar de novo</button>
    </p>

    <main class="relative min-h-0 flex-1">
      <RouterView />
    </main>

    <nav
      class="z-[1100] grid h-16 shrink-0 grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Principal"
    >
      <RouterLink
        v-for="item in NAV_ITEMS"
        :key="item.to"
        :to="item.to"
        class="flex flex-col items-center justify-center gap-0.5 text-xs font-bold text-ink-muted"
        exact-active-class="!text-laterite"
      >
        <component :is="item.icon" :size="22" aria-hidden="true" />
        {{ item.label }}
      </RouterLink>
    </nav>
  </div>
</template>
