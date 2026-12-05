<script setup lang="ts">
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

/**
 * Botão padrão do site. Vira link quando recebe `to` (rota interna) ou `href` (externo).
 *
 *   <XButton label="Rota" :icon="Navigation" :href="links.google" />
 *   <XButton variant="outline" label="Ver no mapa" :to="{ name: 'station-detail', params: { stationId } }" />
 */
const props = withDefaults(
  defineProps<{
    label?: string
    /** primary = laterita; outline = borda escura; ghost = borda clara; gold = destaque; dark = tinta. */
    variant?: 'primary' | 'outline' | 'ghost' | 'gold' | 'dark'
    size?: 'md' | 'lg'
    icon?: Component
    to?: RouteLocationRaw
    href?: string
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button' },
)

const VARIANTS = {
  primary: 'bg-laterite text-white hover:bg-laterite-deep',
  outline: 'border-2 border-ink bg-surface text-ink',
  ghost: 'border-2 border-line bg-surface text-ink hover:border-ink',
  gold: 'bg-gold text-ink',
  dark: 'bg-ink text-white',
}

const classes = computed(() => [
  'inline-flex items-center justify-center gap-1.5 rounded-(--radius-card) font-bold transition-colors duration-150 disabled:opacity-60',
  props.size === 'lg' ? 'h-12 px-4' : 'h-11 px-3.5 text-sm',
  props.block && 'w-full',
  VARIANTS[props.variant],
])
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="classes">
    <component :is="icon" v-if="icon" :size="16" aria-hidden="true" />
    <slot>{{ label }}</slot>
  </NuxtLink>
  <a v-else-if="href" :href="href" target="_blank" rel="noopener" :class="classes">
    <component :is="icon" v-if="icon" :size="16" aria-hidden="true" />
    <slot>{{ label }}</slot>
  </a>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading">
    <component :is="icon" v-if="icon" :size="16" :class="loading && 'animate-pulse'" aria-hidden="true" />
    <slot>{{ label }}</slot>
  </button>
</template>
