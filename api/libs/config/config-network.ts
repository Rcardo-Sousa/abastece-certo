import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';

/**
 * O Node tenta cada IP do host (IPv4/IPv6) por só 250 ms antes de pular para o próximo.
 * Do Brasil, abrir conexão com o Neon/Upstash (EUA) leva 300–600 ms: todas as tentativas
 * estouravam e o banco caía com ETIMEDOUT. 2 s por endereço dá folga sem travar a API.
 * Chamar antes de criar a aplicação (servidor e comandos `npm run`).
 */
export function configNetwork() {
    setDefaultAutoSelectFamilyAttemptTimeout(2_000);
}
