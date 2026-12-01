import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';

/**
 * Opções do PostgreSQL compartilhadas entre a aplicação Nest e a CLI do TypeORM,
 * para que as migrations rodem exatamente com a mesma configuração.
 */
export function buildDataSourceOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    migrations: [join(import.meta.dirname, 'migrations', '*.js')],
    synchronize: false,
  };
}
