import { useRequest, type RequestOptions } from './use-request'

/** POST: o payload vai no corpo, em JSON. */
export function usePost<T>(path: string, payload?: object, options?: RequestOptions) {
  return useRequest<T>(path, payload, { ...options, method: 'post' })
}
