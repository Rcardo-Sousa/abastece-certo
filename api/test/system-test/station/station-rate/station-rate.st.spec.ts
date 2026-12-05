import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationRate } from '../../@api/station/api-station-rate.js';

describe('station > StationRate', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | avalia com 5 estrelas | espera média 5', async () => {
        expect(await apiStationRate(xContext.stationId, { stars: 5 })).toEqual({ average: 5, count: 1 });
    });

    it('Outro motorista | avalia com 4 estrelas | espera média 4,5 de 2 avaliações', async () => {
        expect(await apiStationRate(xContext.stationId, { stars: 4 })).toEqual({ average: 4.5, count: 2 });
    });
});
