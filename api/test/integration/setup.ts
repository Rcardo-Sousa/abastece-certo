import '#lib/shared/custom-config/load-env.js';

/** Os testes de integração gravam e apagam no banco: só com o Postgres local (Docker). */
const databaseUrl = process.env.DATABASE_URL ?? '';
if (!/@(localhost|127\.0\.0\.1)(:\d+)?\//.test(databaseUrl)) {
    throw new Error(
        'Testes de integração só rodam com o banco local. Ex.: DATABASE_URL=postgres://abastece:abastece@localhost:5432/abastece_certo',
    );
}
