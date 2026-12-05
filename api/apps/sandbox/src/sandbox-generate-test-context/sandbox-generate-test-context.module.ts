import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { SandboxGenerateTestContextController } from './sandbox-generate-test-context.controller.js';
import { SandboxGenerateTestContextService } from './sandbox-generate-test-context.service.js';

@Module({
    imports: [ModelModule],
    controllers: [SandboxGenerateTestContextController],
    providers: [SandboxGenerateTestContextService],
})
export class SandboxGenerateTestContextModule {}
