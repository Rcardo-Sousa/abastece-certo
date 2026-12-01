import { DataSource } from 'typeorm';
import { validateEnv } from '../config/env.js';
import { buildDataSourceOptions } from './typeorm.config.js';

// Usado apenas pela CLI do TypeORM (scripts migration:*).
try {
  process.loadEnvFile();
} catch {
  // Sem .env: usa as variáveis já definidas no ambiente.
}

const env = validateEnv(process.env);

export default new DataSource(buildDataSourceOptions(env.DATABASE_URL));
