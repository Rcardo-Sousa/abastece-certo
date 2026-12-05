import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationPriceReport } from '../../@api/station/api-station-price-report.js';
import { expectApiError } from '../../@utils/expect-api-error.js';

describe('station > StationPriceReport@InvalidValue', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | digita R$ 43,90 por engano | espera 400 com a faixa aceita', async () => {
        const error = await expectApiError(() =>
            apiStationPriceReport(xContext.stationId, { fuel: FuelEnum.ETANOL, value: 43.9 }),
        );

        expect(error.response.status).toBe(400);
        expect(error.response.data.code).toBe('VALIDATION_ERROR');
        expect(error.response.data.message).toBe('"value" deve ser um número entre 2 e 15.');
    });
});
