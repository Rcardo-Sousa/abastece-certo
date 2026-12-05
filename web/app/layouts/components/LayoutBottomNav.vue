<script setup lang="ts">
/** Menu inferior no celular (some no computador, onde o menu fica no topo). */
const route = useRoute()
</script>

<template>
  <nav
    class="z-[1100] grid h-16 shrink-0 grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    aria-label="Principal"
  >
    <NuxtLink
      v-for="item in NAV_ITEMS"
      :key="item.to"
      :to="{ name: item.to }"
      class="flex flex-col items-center justify-center gap-0.5 text-xs font-bold"
      :class="route.meta.nav === item.nav ? 'text-laterite' : 'text-ink-muted'"
      :aria-current="route.meta.nav === item.nav ? 'page' : undefined"
    >
      <component :is="item.icon" :size="22" aria-hidden="true" />
      {{ item.label }}
    </NuxtLink>
  </nav>
</template>
