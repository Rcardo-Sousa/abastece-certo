import { Module } from '@nestjs/common';
import { SandboxCleanTestContextModule } from './sandbox-clean-test-context/sandbox-clean-test-context.module.js';
import { SandboxGenerateTestContextModule } from './sandbox-generate-test-context/sandbox-generate-test-context.module.js';

/**
 * Ferramentas para os system tests criarem e apagarem dados de teste.
 * Só é registrado fora de produção (ver AbasteceCertoModule).
 */
@Module({
    imports: [SandboxGenerateTestContextModule, SandboxCleanTestContextModule],
})
export class SandboxModule {}
