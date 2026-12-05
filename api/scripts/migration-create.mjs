/**
 * Cria uma migration a partir da diferença entre as entities e o banco LOCAL e a registra
 * em libs/model/migrations.ts. Uso (depois de alterar a entity):
 *
 *   npm run migration:create -- NomeEmPascalCase
 *
 * Sem diferença, não cria nada. Nunca escreva CREATE/ALTER à mão: altere a entity.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MIGRATIONS_DIR = 'libs/model/migrations';
const MIGRATIONS_FILE = 'libs/model/migrations.ts';

const name = process.argv[2];
if (!/^[A-Z][A-Za-z0-9]+$/.test(name ?? '')) {
    console.error('Uso: npm run migration:create -- NomeEmPascalCase');
    process.exit(1);
}

try {
    process.loadEnvFile();
} catch {
    // sem .env: usa o ambiente
}
if (!/@(localhost|127\.0\.0\.1)(:\d+)?\//.test(process.env.DATABASE_URL ?? '')) {
    console.error('Gere migrations comparando com o banco local (Docker), não com o de produção.');
    console.error(
        'Ex.: DATABASE_URL=postgres://abastece:abastece@localhost:5432/abastece_certo npm run migration:create -- Nome',
    );
    process.exit(1);
}

const before = new Set(readdirSync(MIGRATIONS_DIR));
try {
    execFileSync(
        'npx',
        ['typeorm', 'migration:generate', '-d', 'dist/libs/model/data-source.js', join(MIGRATIONS_DIR, name)],
        { stdio: 'inherit' },
    );
} catch {
    console.log('Nenhuma migration criada: as entities já estão iguais ao banco?');
    process.exit(0);
}

const created = readdirSync(MIGRATIONS_DIR).find((file) => !before.has(file));
if (!created) process.exit(0);

const path = join(MIGRATIONS_DIR, created);
const source = readFileSync(path, 'utf8');
const className = source.match(/export class (\w+)/)?.[1];
writeFileSync(path, `// @generated-by migration:create\n${source}`);

const lines = readFileSync(MIGRATIONS_FILE, 'utf8').split('\n');
const lastImport = lines.findLastIndex((line) => line.startsWith('import '));
lines.splice(lastImport + 1, 0, `import { ${className} } from './migrations/${created.replace(/\.ts$/, '.js')}';`);
const registry = lines.join('\n').replace(/\n\];/, `\n    ${className},\n];`);
writeFileSync(MIGRATIONS_FILE, registry);

execFileSync('npx', ['prettier', '--write', path, MIGRATIONS_FILE], { stdio: 'inherit' });
console.log(`Criada ${path} e registrada em ${MIGRATIONS_FILE}. Revise o SQL e rode: npm run migration:run`);
