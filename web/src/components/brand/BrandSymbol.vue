<script setup lang="ts">
/** Gota em terra vermelha com curvas de nível e o ponto dourado do melhor preço. */
withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path
      d="M32 3.5C32 3.5 11 16.3 11 41.5a21 21 0 0 0 42 0C53 16.3 32 3.5 32 3.5Z"
      fill="#A3361E"
    />
    <g fill="none" stroke="#F3F4F1" stroke-width="2.4" opacity=".92">
      <ellipse cx="30.5" cy="44" rx="14" ry="10" />
      <ellipse cx="31" cy="45" rx="8.5" ry="6" />
    </g>
    <circle cx="31.5" cy="45.6" r="3.4" fill="#E8A92A" />
  </svg>
</template>
