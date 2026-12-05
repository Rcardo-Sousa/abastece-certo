import { acceptHMRUpdate, defineStore } from 'pinia'
import { BaseResponseError } from '~/services/@base/base-response-error'
import { healthService } from '~/services/health/health.service'
import type { Message } from '~/types/message'

/**
 * Estado do layout: aviso de "sem conexão" e as mensagens flutuantes (toasts).
 * As telas mostram mensagens com `showSuccess` / `showFail` (utils/message.ts).
 */
const useLayoutStore = defineStore('useLayoutStore', () => {
  /** API fora do ar ou aparelho sem internet. */
  const isOffline = ref(false)
  const messages = ref<Message[]>([])
  let nextId = 1

  async function checkApi() {
    try {
      await healthService()
      isOffline.value = false
    } catch (error) {
      // 503 = API no ar com o banco ou o Redis fora: o site ainda funciona com o cache.
      isOffline.value = !(error instanceof BaseResponseError && error.status > 0)
    }
  }

  function showMessage(type: MessageTypeEnum, text: string, durationMs = 4000) {
    const id = nextId++
    messages.value = [...messages.value, { id, type, text }]
    setTimeout(() => closeMessage(id), durationMs)
  }

  function closeMessage(id: number) {
    messages.value = messages.value.filter((message) => message.id !== id)
  }

  return { isOffline, messages, checkApi, showMessage, closeMessage }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useLayoutStore, import.meta.hot))

export default useLayoutStore
