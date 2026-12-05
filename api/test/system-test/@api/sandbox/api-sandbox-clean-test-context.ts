import type { SandboxCleanTestContext } from '#apps/sandbox/src/sandbox-clean-test-context/sandbox-clean-test-context.js';
import type { SandboxCleanTestContextDto } from '#apps/sandbox/src/sandbox-clean-test-context/sandbox-clean-test-context.dto.js';
import { usePost } from '../../@utils/use-post.js';

export function apiSandboxCleanTestContext(payload: SandboxCleanTestContextDto) {
    return usePost<SandboxCleanTestContext>('sandbox/clean-test-context', payload);
}
