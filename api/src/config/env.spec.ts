import { validateEnv } from './env.js';

const base = {
  DATABASE_URL: 'postgres://abastece:abastece@localhost:5432/abastece_certo',
  REDIS_URL: 'redis://localhost:6379',
};

describe('validateEnv', () => {
  it('aplica os valores padrão', () => {
    expect(validateEnv(base)).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      DATABASE_URL: base.DATABASE_URL,
      REDIS_URL: base.REDIS_URL,
      CORS_ORIGIN: 'http://localhost:5173',
      ANP_IMPORT_ENABLED: false,
      ANP_CSV_URLS: undefined,
    });
  });

  it('lê ANP_IMPORT_ENABLED e ANP_CSV_URLS', () => {
    const env = validateEnv({
      ...base,
      ANP_IMPORT_ENABLED: 'true',
      ANP_CSV_URLS: ' https://a.csv,https://b.csv ',
    });
    expect(env.ANP_IMPORT_ENABLED).toBe(true);
    expect(env.ANP_CSV_URLS).toBe('https://a.csv,https://b.csv');
  });

  it('falha com ANP_IMPORT_ENABLED inválido', () => {
    expect(() => validateEnv({ ...base, ANP_IMPORT_ENABLED: 'sim' })).toThrow(
      'ANP_IMPORT_ENABLED',
    );
  });

  it('converte PORT para número', () => {
    expect(validateEnv({ ...base, PORT: '8080' }).PORT).toBe(8080);
  });

  it('falha sem DATABASE_URL', () => {
    expect(() => validateEnv({ REDIS_URL: base.REDIS_URL })).toThrow(
      'DATABASE_URL',
    );
  });

  it('falha com PORT inválida', () => {
    expect(() => validateEnv({ ...base, PORT: 'abc' })).toThrow('PORT');
  });

  it('falha com NODE_ENV desconhecido', () => {
    expect(() => validateEnv({ ...base, NODE_ENV: 'staging' })).toThrow(
      'NODE_ENV',
    );
  });
});
