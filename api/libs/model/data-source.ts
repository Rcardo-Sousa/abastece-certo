import { DataSource } from 'typeorm';
import { customConfigDatabase } from '#lib/shared/custom-config/custom-config.database.js';
import { buildTypeOrmConfig } from './typeorm.config.js';

/** Usado só pela CLI do TypeORM (scripts `migration:*` do package.json). */
export default new DataSource(buildTypeOrmConfig(customConfigDatabase().database));
