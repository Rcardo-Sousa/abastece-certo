import { ApiRequestError } from './use-request.js';

/** Roda a chamada e devolve o erro da API; falha o teste se a chamada der certo. */
export async function expectApiError(call: () => Promise<unknown>): Promise<ApiRequestError> {
    try {
        await call();
    } catch (error) {
        if (error instanceof ApiRequestError) return error;
        throw error;
    }
    throw new Error('A chamada deveria ter falhado.');
}
