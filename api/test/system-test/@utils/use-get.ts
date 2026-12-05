import { useRequest } from './use-request.js';

export function useGet<T>(path: string, query?: object) {
    return useRequest<T>(path, { method: 'GET', query });
}
