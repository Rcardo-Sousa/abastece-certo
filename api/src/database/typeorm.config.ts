import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';

/** Neon e outros Postgres gerenciados exigem TLS; o Docker local não. */
function needsSsl(databaseUrl: string): boolean {
  return (
    /sslmode=require/i.test(databaseUrl) ||
    /neon\.tech/i.test(databaseUrl) ||
    /ssl=true/i.test(databaseUrl)
  );
}

/**
 * Opções do PostgreSQL compartilhadas entre a aplicação Nest e a CLI do TypeORM,
 * para que as migrations rodem exatamente com a mesma configuração.
 */
export function buildDataSourceOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    ssl: needsSsl(databaseUrl) ? { rejectUnauthorized: false } : undefined,
    migrations: [join(import.meta.dirname, 'migrations', '*.js')],
    synchronize: false,
  };
}
