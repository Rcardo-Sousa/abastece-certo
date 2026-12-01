export type NodeEnv = 'development' | 'test' | 'production';

export interface Env {
  NODE_ENV: NodeEnv;
  PORT: number;
  DATABASE_URL: string;
  REDIS_URL: string;
  CORS_ORIGIN: string;
  /** Liga a importação diária de preços da ANP (06:00, horário de Cuiabá). */
  ANP_IMPORT_ENABLED: boolean;
  /** URLs dos CSVs da ANP, separadas por vírgula. Vazio: procura na página da ANP. */
  ANP_CSV_URLS: string | undefined;
}

const NODE_ENVS: readonly NodeEnv[] = ['development', 'test', 'production'];

function requireString(
  config: Record<string, unknown>,
  key: keyof Env,
): string {
  const value = config[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Variável de ambiente obrigatória ausente: ${key}`);
  }
  return value.trim();
}

function parseBoolean(raw: unknown, key: keyof Env): boolean {
  if (raw === undefined || raw === '') return false;
  if (raw === 'true' || raw === true) return true;
  if (raw === 'false' || raw === false) return false;
  throw new Error(`${key} deve ser true ou false: ${JSON.stringify(raw)}`);
}

/**
 * Valida e tipa as variáveis de ambiente na inicialização.
 * Falha cedo, com mensagem clara, em vez de quebrar no meio de uma requisição.
 */
export function validateEnv(config: Record<string, unknown>): Env {
  const nodeEnv = (config.NODE_ENV ?? 'development') as NodeEnv;
  if (!NODE_ENVS.includes(nodeEnv)) {
    throw new Error(`NODE_ENV inválido: ${String(config.NODE_ENV)}`);
  }

  const port = Number(config.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`PORT inválida: ${String(config.PORT)}`);
  }

  return {
    NODE_ENV: nodeEnv,
    PORT: port,
    DATABASE_URL: requireString(config, 'DATABASE_URL'),
    REDIS_URL: requireString(config, 'REDIS_URL'),
    CORS_ORIGIN:
      typeof config.CORS_ORIGIN === 'string' && config.CORS_ORIGIN !== ''
        ? config.CORS_ORIGIN
        : 'http://localhost:5173',
    ANP_IMPORT_ENABLED: parseBoolean(config.ANP_IMPORT_ENABLED, 'ANP_IMPORT_ENABLED'),
    ANP_CSV_URLS:
      typeof config.ANP_CSV_URLS === 'string' && config.ANP_CSV_URLS.trim() !== ''
        ? config.ANP_CSV_URLS.trim()
        : undefined,
  };
}
