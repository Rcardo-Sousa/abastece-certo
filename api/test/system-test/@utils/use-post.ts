import { useRequest } from './use-request.js';

export function usePost<T>(path: string, body: object) {
    return useRequest<T>(path, { method: 'POST', body });
}
