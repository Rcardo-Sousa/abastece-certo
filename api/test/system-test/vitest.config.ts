import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { sourceAliases } from '../unit/vitest.config.js';

const root = fileURLToPath(new URL('../..', import.meta.url));

/**
 * System tests: chamam a API no ar (padrão http://localhost:3000/api; outra porta com ST_API_URL).
 * Cada teste cria o próprio posto pelo sandbox e o apaga no fim.
 */
export default defineConfig({
    resolve: { alias: sourceAliases },
    test: {
        globals: true,
        root,
        include: ['test/system-test/**/*.st.spec.ts'],
        testTimeout: 30_000,
    },
});
