<script setup lang="ts">
import type { NuxtError } from '#app'

/** Página de erro geral (ex.: falha ao carregar um pedaço do site depois de um deploy). */
const props = defineProps<{ error: NuxtError }>()

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="grid h-full place-items-center p-6">
    <div class="flex max-w-md flex-col items-start gap-4">
      <XBrandLogo />
      <h1 class="text-3xl font-bold">Algo deu errado</h1>
      <p class="text-ink-muted">
        {{ props.error.statusCode === 404 ? 'Esta página não existe.' : 'Não foi possível abrir esta tela agora.' }}
      </p>
      <XButton label="Voltar para o mapa" size="lg" @click="goHome" />
    </div>
  </div>
</template>
