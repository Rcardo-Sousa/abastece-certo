import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { SandboxCleanTestContextController } from './sandbox-clean-test-context.controller.js';
import { SandboxCleanTestContextService } from './sandbox-clean-test-context.service.js';

@Module({
    imports: [ModelModule],
    controllers: [SandboxCleanTestContextController],
    providers: [SandboxCleanTestContextService],
})
export class SandboxCleanTestContextModule {}
