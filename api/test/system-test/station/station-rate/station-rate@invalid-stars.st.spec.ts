import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationRate } from '../../@api/station/api-station-rate.js';
import { expectApiError } from '../../@utils/expect-api-error.js';

describe('station > StationRate@InvalidStars', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | envia 9 estrelas | espera 400', async () => {
        const error = await expectApiError(() => apiStationRate(xContext.stationId, { stars: 9 }));

        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toBe('"stars" deve ser um número inteiro de 1 a 5.');
    });
});
