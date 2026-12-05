import './load-env.js';
import { requireEnv } from './custom-config.helpers.js';

export class CustomConfigDatabase {
    url: string;
    /** Neon e outros Postgres gerenciados exigem TLS; o Docker local não. */
    ssl: boolean;
}

export const customConfigDatabase = (): { database: CustomConfigDatabase } => {
    const url = requireEnv('DATABASE_URL');
    return {
        database: {
            url,
            ssl: /sslmode=require|ssl=true|neon\.tech/i.test(url),
        },
    };
};
