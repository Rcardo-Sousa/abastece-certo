import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationCompare } from '../../@api/station/api-station-compare.js';
import { expectApiError } from '../../@utils/expect-api-error.js';

describe('station > StationCompare@PriceNotFound', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste sem preço | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | compara um posto sem preço recente | espera 404', async () => {
        const error = await expectApiError(() => apiStationCompare(xContext.stationId));

        expect(error.response.status).toBe(404);
        expect(error.response.data.code).toBe('StationCompareService.PRICE_NOT_FOUND');
    });
});
