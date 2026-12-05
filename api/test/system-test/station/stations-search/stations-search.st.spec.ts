import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationsSearch } from '../../@api/station/api-stations-search.js';

describe('station > StationsSearch', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | busca pelo nome em caixa alta | espera o posto', async () => {
        const results = await apiStationsSearch({ q: xContext.name.toUpperCase() });

        expect(results).toEqual([expect.objectContaining({ id: xContext.stationId, name: xContext.name })]);
    });
});
