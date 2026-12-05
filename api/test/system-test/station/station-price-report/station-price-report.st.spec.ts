import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationHistory } from '../../@api/station/api-station-history.js';
import { apiStationPriceReport } from '../../@api/station/api-station-price-report.js';

describe('station > StationPriceReport', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | informa o preço do etanol | espera o preço gravado com 3 casas', async () => {
        const price = await apiStationPriceReport(xContext.stationId, { fuel: FuelEnum.ETANOL, value: 4.3891 });

        expect(price).toMatchObject({ fuel: 'etanol', value: 4.389, source: 'driver' });
        expect(price.collectedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(new Date(price.createdAt).toString()).not.toBe('Invalid Date');
    });

    it('Motorista | informa de novo no mesmo dia | espera que substitua o anterior', async () => {
        await apiStationPriceReport(xContext.stationId, { fuel: FuelEnum.ETANOL, value: 4.29 });
        const history = await apiStationHistory(xContext.stationId, { days: 7 });

        expect(history).toEqual([expect.objectContaining({ fuel: 'etanol', value: 4.29 })]);
    });
});
