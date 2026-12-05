import type { Ref } from 'vue'
import type { BaseResponse } from '~/services/@base/base-response'

interface UseFormOptions<F, R> {
  /** O service que envia o formulário (ex.: `stationRateService`). */
  confirmService: (payload: F) => Promise<BaseResponse<R>>
  /** Valores iniciais do formulário. */
  getDefault: () => F
}

/**
 * Estado de um formulário que envia para a API: `form`, `isLoading` e `error`.
 * `confirm()` envia e devolve a resposta; se falhar, preenche `error` e devolve null.
 */
export function useForm<F extends object, R>({ confirmService, getDefault }: UseFormOptions<F, R>) {
  const form = ref(getDefault()) as Ref<F>
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  function init() {
    form.value = getDefault()
    error.value = null
    isLoading.value = false
  }

  async function confirm(): Promise<R | null> {
    isLoading.value = true
    error.value = null
    try {
      const { data } = await confirmService(form.value)
      return data
    } catch (e) {
      error.value = apiErrorMessage(e, 'Não foi possível enviar agora. Tente de novo.')
      return null
    } finally {
      isLoading.value = false
    }
  }

  return { form, isLoading, error, init, confirm }
}
