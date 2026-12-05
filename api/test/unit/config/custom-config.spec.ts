import { customConfigAnp } from '#lib/shared/custom-config/custom-config.anp.js';
import { customConfigBase } from '#lib/shared/custom-config/custom-config.base.js';
import { customConfigDatabase } from '#lib/shared/custom-config/custom-config.database.js';

describe('custom-config', () => {
    beforeEach(() => {
        vi.stubEnv('NODE_ENV', '');
        vi.stubEnv('PORT', '');
        vi.stubEnv('CORS_ORIGIN', '');
        vi.stubEnv('ENABLE_SWAGGER', '');
        vi.stubEnv('ANP_IMPORT_ENABLED', '');
        vi.stubEnv('ANP_CSV_URLS', '');
    });

    afterEach(() => vi.unstubAllEnvs());

    it('aplica os valores padrão', () => {
        expect(customConfigBase().base).toEqual({
            nodeEnv: 'development',
            port: 3000,
            corsOrigin: 'http://localhost:5173',
            enableSwagger: true,
        });
        expect(customConfigAnp().anp).toEqual({ importEnabled: false, csvUrls: [] });
    });

    it('lê ANP_IMPORT_ENABLED e ANP_CSV_URLS', () => {
        vi.stubEnv('ANP_IMPORT_ENABLED', 'true');
        vi.stubEnv('ANP_CSV_URLS', ' https://a.csv,https://b.csv ');
        expect(customConfigAnp().anp).toEqual({ importEnabled: true, csvUrls: ['https://a.csv', 'https://b.csv'] });
    });

    it('converte PORT para número', () => {
        vi.stubEnv('PORT', '8080');
        expect(customConfigBase().base.port).toBe(8080);
    });

    it.each([
        ['ANP_IMPORT_ENABLED', 'sim', () => customConfigAnp()],
        ['PORT', 'abc', () => customConfigBase()],
        ['NODE_ENV', 'staging', () => customConfigBase()],
        ['DATABASE_URL', '', () => customConfigDatabase()],
    ])('falha com %s = %j', (key, value, read) => {
        vi.stubEnv(key, value);
        expect(read).toThrow(key);
    });

    it('liga o TLS para o Neon e desliga para o Docker local', () => {
        vi.stubEnv('DATABASE_URL', 'postgresql://u:p@ep-x.neon.tech/db?sslmode=require');
        expect(customConfigDatabase().database.ssl).toBe(true);
        vi.stubEnv('DATABASE_URL', 'postgres://abastece:abastece@localhost:5432/abastece_certo');
        expect(customConfigDatabase().database.ssl).toBe(false);
    });
});
