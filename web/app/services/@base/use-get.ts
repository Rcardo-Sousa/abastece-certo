import { useRequest, type RequestOptions } from './use-request'

/** GET: o payload vai na query string. */
export function useGet<T>(path: string, payload?: object, options?: RequestOptions) {
  return useRequest<T>(path, payload, { ...options, method: 'get' })
}
