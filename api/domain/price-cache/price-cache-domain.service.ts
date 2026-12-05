import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { errorMessage } from '#lib/utils/error-message.js';

const VERSION_KEY = 'prices:version';

/**
 * Cache dos cálculos que dependem dos preços (ranking, painel, médias).
 *
 * Cada chave carrega a "versão" atual dos preços. Quando entra preço novo,
 * `invalidate()` sobe a versão e todas as chaves antigas deixam de ser lidas
 * (expiram sozinhas pelo TTL). Assim não é preciso saber quais chaves apagar.
 * Se o Redis estiver fora, calcula direto: o cache nunca derruba a resposta.
 */
@Injectable()
export class PriceCacheDomainService {
    private readonly logger = new Logger(PriceCacheDomainService.name);

    constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

    async getOrSet<T>(key: string, ttlMs: number, compute: () => Promise<T>): Promise<T> {
        let fullKey: string | null = null;
        try {
            const version = (await this.cache.get<number>(VERSION_KEY)) ?? 0;
            fullKey = `p${version}:${key}`;
            const hit = await this.cache.get<T>(fullKey);
            if (hit !== undefined && hit !== null) return hit;
        } catch (error) {
            this.warn(error);
        }

        const value = await compute();
        if (fullKey) {
            await this.cache.set(fullKey, value, ttlMs).catch((error: unknown) => this.warn(error));
        }
        return value;
    }

    /** Chamar sempre que preços mudarem (motorista informou, ANP importou). */
    async invalidate(): Promise<void> {
        try {
            const version = (await this.cache.get<number>(VERSION_KEY)) ?? 0;
            await this.cache.set(VERSION_KEY, version + 1, 0);
        } catch (error) {
            this.warn(error);
        }
    }

    private warn(error: unknown) {
        this.logger.warn(`Cache indisponível: ${errorMessage(error)}`);
    }
}
