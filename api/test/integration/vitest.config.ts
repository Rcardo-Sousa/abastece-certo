import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { sourceAliases } from '../unit/vitest.config.js';

const root = fileURLToPath(new URL('../..', import.meta.url));

/** Testes de integração: o domínio de verdade contra o Postgres e o Redis locais. */
export default defineConfig({
    resolve: { alias: sourceAliases },
    test: {
        globals: true,
        root,
        include: ['test/integration/**/*.it.spec.ts'],
        setupFiles: ['test/integration/setup.ts'],
        testTimeout: 30_000,
    },
});
