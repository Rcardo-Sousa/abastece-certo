<script setup lang="ts">
import { CircleCheck, CircleAlert, X } from 'lucide-vue-next'
import useLayoutStore from '~/stores/layout/layout.store'

/** Avisos flutuantes (showSuccess / showFail), empilhados no topo. */
const layout = useLayoutStore()
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 top-16 z-[1300] flex flex-col items-center gap-2 px-3"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="message in layout.messages"
        :key="message.id"
        class="pointer-events-auto flex w-full max-w-md items-start gap-2 rounded-(--radius-card) px-3 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_rgb(30_27_24/0.25)]"
        :class="message.type === MessageTypeEnum.SUCCESS ? 'bg-buriti' : 'bg-danger'"
        :role="message.type === MessageTypeEnum.SUCCESS ? 'status' : 'alert'"
      >
        <component
          :is="message.type === MessageTypeEnum.SUCCESS ? CircleCheck : CircleAlert"
          :size="18"
          class="mt-px shrink-0"
          aria-hidden="true"
        />
        <span class="flex-1">{{ message.text }}</span>
        <button
          type="button"
          class="-m-1 grid size-7 place-items-center rounded-full hover:bg-white/15"
          aria-label="Fechar aviso"
          @click="layout.closeMessage(message.id)"
        >
          <X :size="15" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 180ms var(--ease-out),
    transform 180ms var(--ease-out);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
