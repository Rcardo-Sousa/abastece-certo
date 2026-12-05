/**
 * Endereço da API que os system tests chamam (a API precisa estar no ar).
 * Só aceita a máquina local: os testes criam e apagam dados.
 */
export const API_BASE_URL = process.env.ST_API_URL ?? 'http://localhost:3000/api';

if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(API_BASE_URL)) {
    throw new Error(`System tests só rodam contra a API local, não contra ${API_BASE_URL}.`);
}
