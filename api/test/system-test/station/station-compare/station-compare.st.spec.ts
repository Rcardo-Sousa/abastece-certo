import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationCompare } from '../../@api/station/api-station-compare.js';
import { apiStationPriceReport } from '../../@api/station/api-station-price-report.js';

describe('station > StationCompare', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext({ lat: -14.2, lng: -58.4 });
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | informa o preço do diesel S10 | espera sucesso', async () => {
        await apiStationPriceReport(xContext.stationId, { fuel: FuelEnum.DIESEL_S10, value: 6.29 });
    });

    it('Motorista | compara o posto com os vizinhos | espera o posto como mais barato', async () => {
        const comparison = await apiStationCompare(xContext.stationId, { fuel: FuelEnum.DIESEL_S10, radius: 500 });

        expect(comparison).toMatchObject({ fuel: 'diesel_s10', value: 6.29, rank: 1, total: 1, radius: 500 });
        expect(comparison.cheapest).toMatchObject({ id: xContext.stationId, distanceMeters: 0 });
    });
});
