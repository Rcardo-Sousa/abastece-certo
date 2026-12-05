import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationsBatch } from '../../@api/station/api-stations-batch.js';

describe('station > StationsBatch', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | abre os favoritos sem localização | espera o posto sem distância', async () => {
        const [station] = await apiStationsBatch({ ids: [xContext.stationId] });

        expect(station).toMatchObject({ id: xContext.stationId, name: xContext.name, distanceMeters: null });
    });
});
