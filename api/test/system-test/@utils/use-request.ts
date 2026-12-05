import { API_BASE_URL } from '../config.js';

/** Erro HTTP no formato que os testes conferem: `e.response.status` e `e.response.data.code`. */
export class ApiRequestError extends Error {
    constructor(readonly response: { status: number; data: { code?: string; message?: string; data?: unknown } }) {
        super(`HTTP ${response.status}: ${response.data?.message ?? ''}`);
    }
}

export interface RequestOptions {
    method: 'GET' | 'POST';
    query?: object;
    body?: object;
}

/** Monta a URL (query sem valores vazios), chama a API e devolve o JSON; erro HTTP vira ApiRequestError. */
export async function useRequest<T>(path: string, { method, query, body }: RequestOptions): Promise<T> {
    const url = new URL(`${API_BASE_URL}/${path}`);
    for (const [key, value] of Object.entries(query ?? {})) {
        if (value === undefined || value === null || value === '') continue;
        url.searchParams.set(key, Array.isArray(value) ? value.join(',') : String(value));
    }

    const response = await fetch(url, {
        method,
        headers: body ? { 'content-type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    if (!response.ok) throw new ApiRequestError({ status: response.status, data });
    return data as T;
}
