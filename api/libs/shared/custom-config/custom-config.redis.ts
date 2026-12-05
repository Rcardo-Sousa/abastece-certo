import './load-env.js';
import { requireEnv } from './custom-config.helpers.js';

export class CustomConfigRedis {
    url: string;
}

export const customConfigRedis = (): { redis: CustomConfigRedis } => ({
    redis: { url: requireEnv('REDIS_URL') },
});
