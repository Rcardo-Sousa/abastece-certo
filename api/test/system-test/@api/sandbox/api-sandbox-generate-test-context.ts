import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import type { SandboxGenerateTestContextDto } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.dto.js';
import { usePost } from '../../@utils/use-post.js';

export function apiSandboxGenerateTestContext(payload: SandboxGenerateTestContextDto = {}) {
    return usePost<SandboxGenerateTestContext>('sandbox/generate-test-context', payload);
}
