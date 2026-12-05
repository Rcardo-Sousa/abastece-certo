<script setup lang="ts">
/**
 * Barra do topo: marca e, no computador, o menu das quatro áreas.
 * No celular, a tela do mapa fica em tela cheia (sem esta barra; o menu inferior continua).
 */
const route = useRoute()
const isMapFullScreen = computed(() => route.meta.nav === 'map')
</script>

<template>
  <header
    class="z-[1100] flex h-14 shrink-0 items-center gap-6 bg-laterite px-4 text-white"
    :class="isMapFullScreen && 'max-md:hidden'"
  >
    <NuxtLink :to="{ name: 'station-map' }" class="rounded-md" aria-label="Abastece Certo, ir para o mapa">
      <XBrandLogo on-dark />
    </NuxtLink>
    <nav class="ml-auto hidden h-full md:flex" aria-label="Principal">
      <NuxtLink
        v-for="item in NAV_ITEMS"
        :key="item.to"
        :to="{ name: item.to }"
        class="flex h-full items-center gap-2 border-b-[3px] px-4 font-bold transition-colors duration-150 hover:text-white"
        :class="route.meta.nav === item.nav ? 'border-gold text-white' : 'border-transparent text-white/80'"
        :aria-current="route.meta.nav === item.nav ? 'page' : undefined"
      >
        <component :is="item.icon" :size="18" aria-hidden="true" />
        {{ item.label }}
      </NuxtLink>
    </nav>
  </header>
</template>
