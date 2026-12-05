<script setup lang="ts">
import LayoutHeader from './components/LayoutHeader.vue'
import LayoutBottomNav from './components/LayoutBottomNav.vue'
import LayoutOfflineBanner from './components/LayoutOfflineBanner.vue'
import LayoutCommon from './components/LayoutCommon.vue'

/**
 * Layout de todas as telas: cabeçalho, conteúdo e menu inferior (celular).
 * - `<RouterView />`: a tela da rota (componente `default`).
 * - `<RouterView name="modal" />`: o painel por cima dela (componente `modal`), ex.: detalhe do posto.
 */
</script>

<template>
  <div class="flex h-full flex-col">
    <LayoutHeader />
    <LayoutOfflineBanner />

    <main class="relative min-h-0 flex-1">
      <RouterView />
      <RouterView name="modal" />
    </main>

    <LayoutBottomNav />
    <LayoutCommon />
  </div>
</template>
