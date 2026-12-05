import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('../..', import.meta.url));

/**
 * `#lib/x.js` aponta para o `dist/` no Node; nos testes, para o código-fonte.
 * O destino termina em `.js` de propósito: o Vite resolve para o `.ts` do mesmo jeito que faz com os
 * imports relativos, e assim cada arquivo é carregado uma vez só (com `.ts` viravam dois módulos).
 */
export const sourceAliases = [
    { find: /^#apps\/(.*)\.js$/, replacement: `${root}apps/$1.js` },
    { find: /^#domain\/(.*)\.js$/, replacement: `${root}domain/$1.js` },
    { find: /^#lib\/(.*)\.js$/, replacement: `${root}libs/$1.js` },
];

/** Testes unitários: rápidos, sem banco, Redis ou rede. */
export default defineConfig({
    resolve: { alias: sourceAliases },
    test: {
        globals: true,
        root,
        include: ['test/unit/**/*.spec.ts'],
    },
});
