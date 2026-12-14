import type { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AbasteceCertoModule } from '#apps/server/src/abastece-certo.module.js';
import { configNetwork } from '#lib/config/config-network.js';

/**
 * Sobe a aplicação sem servidor HTTP, roda a tarefa e fecha.
 * Usado pelos comandos `npm run anp:import`, `anp:history` e `stations:import`.
 */
export async function runCli(task: (app: INestApplicationContext) => Promise<boolean>) {
    configNetwork();
    const app = await NestFactory.createApplicationContext(AbasteceCertoModule.register(), {
        logger: ['error', 'warn', 'log'],
    });
    try {
        const ok = await task(app);
        if (!ok) process.exitCode = 1;
    } finally {
        await app.close();
    }
}
