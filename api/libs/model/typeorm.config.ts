import type { DataSourceOptions } from 'typeorm';
import type { CustomConfigDatabase } from '#lib/shared/custom-config/custom-config.database.js';
import { ENTITIES } from './entities.js';
import { MIGRATIONS } from './migrations.js';

/**
 * Opções do PostgreSQL compartilhadas entre a API e a CLI do TypeORM, para que as
 * migrations rodem exatamente com a mesma configuração.
 * `synchronize` fica desligado: o esquema só muda por migration.
 */
export function buildTypeOrmConfig(database: CustomConfigDatabase): DataSourceOptions {
    return {
        type: 'postgres',
        url: database.url,
        ssl: database.ssl ? { rejectUnauthorized: false } : undefined,
        entities: ENTITIES,
        migrations: MIGRATIONS,
        synchronize: false,
        uuidExtension: 'pgcrypto',
    };
}
