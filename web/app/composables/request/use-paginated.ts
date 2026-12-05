import type { RequestOptions } from '~/services/@base/use-request'
import type { BaseResponse } from '~/services/@base/base-response'
import type { BasePayloadPaginated } from '~/services/@base/base-payload-paginated'
import type { BaseResponsePaginated } from '~/services/@base/base-response-paginated'

interface UsePaginatedOptions<P extends BasePayloadPaginated, T> {
  findService: (payload: P, options?: RequestOptions) => Promise<BaseResponse<BaseResponsePaginated<T>>>
  /** Filtros da listagem; a página é somada aqui dentro. */
  getPayload: () => Omit<P, 'page'>
  errorMessage?: string
}

/**
 * Listagem paginada no servidor (ex.: tabela do painel).
 * `find()` volta para a página 1 (filtro mudou); `goPage(n)` troca de página.
 */
export function usePaginated<P extends BasePayloadPaginated, T>({
  findService,
  getPayload,
  errorMessage,
}: UsePaginatedOptions<P, T>) {
  const page = ref(1)
  const list = useShow({
    findService,
    getPayload: () => ({ ...getPayload(), page: page.value }) as P,
    errorMessage,
  })

  const totalPages = computed(() => {
    const data = list.data.value
    return data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1
  })

  function find() {
    page.value = 1
    return list.find()
  }

  function goPage(next: number) {
    page.value = Math.min(Math.max(1, next), totalPages.value)
    return list.find()
  }

  return { ...list, page, totalPages, find, goPage }
}
