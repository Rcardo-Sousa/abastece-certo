import type { RequestOptions } from '~/services/@base/use-request'
import type { BaseResponse } from '~/services/@base/base-response'

interface UseShowOptions<P, R> {
  /** O service que busca os dados (ex.: `rankingService`). */
  findService: (payload: P, options?: RequestOptions) => Promise<BaseResponse<R>>
  /** Monta o payload na hora da busca (lê filtros, parâmetros da rota...). */
  getPayload: () => P
  /** Mensagem mostrada na tela se a busca falhar. */
  errorMessage?: string
}

/**
 * Busca de um recurso com estado de carregando/erro — o "find" das stores.
 * Uma busca nova cancela a anterior, então resposta atrasada nunca sobrescreve a nova.
 *
 *   const ranking = useShow({ findService: rankingService, getPayload: () => ({ ... }) })
 *   await ranking.find()   // ranking.data, ranking.isLoading, ranking.error
 */
export function useShow<P, R>({ findService, getPayload, errorMessage }: UseShowOptions<P, R>) {
  const data = shallowRef<R | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  let controller: AbortController | null = null

  async function find(): Promise<R | null> {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    isLoading.value = true
    error.value = null
    try {
      const response = await findService(getPayload(), { signal })
      if (signal.aborted) return null
      data.value = response.data
      return response.data
    } catch (e) {
      if (signal.aborted) return null
      error.value = apiErrorMessage(e, errorMessage)
      return null
    } finally {
      if (!signal.aborted) isLoading.value = false
    }
  }

  function reset() {
    controller?.abort()
    data.value = null
    error.value = null
    isLoading.value = false
  }

  return { data, isLoading, error, find, reset }
}
