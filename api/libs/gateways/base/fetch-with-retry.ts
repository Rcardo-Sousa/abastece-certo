const USER_AGENT = 'AbasteceCerto/0.1 (projeto academico)';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface FetchRetryOptions {
    method?: 'GET' | 'POST';
    body?: URLSearchParams;
    attempts?: number;
    timeoutMs?: number;
    fetchFn?: typeof fetch;
    wait?: (ms: number) => Promise<unknown>;
}

/**
 * Requisição com novas tentativas: os servidores públicos (ANP, Overpass) oscilam
 * (502/503/504). Erros 4xx não são repetidos, porque tentar de novo não muda a resposta.
 */
export async function fetchWithRetry(
    url: string,
    { method = 'GET', body, attempts = 3, timeoutMs = 120_000, fetchFn = fetch, wait = sleep }: FetchRetryOptions = {},
): Promise<Response> {
    let lastError = '';
    for (let attempt = 1; attempt <= attempts; attempt++) {
        if (attempt > 1) await wait(5_000 * (attempt - 1));
        try {
            const response = await fetchFn(url, {
                method,
                body,
                headers: { 'User-Agent': USER_AGENT },
                signal: AbortSignal.timeout(timeoutMs),
            });
            if (response.ok) return response;
            lastError = `HTTP ${response.status}`;
            if (response.status < 500) break;
        } catch (error) {
            lastError = error instanceof Error ? error.message : String(error);
        }
    }
    throw new Error(`Falha ao baixar ${url}: ${lastError}`);
}
