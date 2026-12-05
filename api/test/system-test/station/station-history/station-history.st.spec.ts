import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationHistory } from '../../@api/station/api-station-history.js';
import { apiStationPriceReport } from '../../@api/station/api-station-price-report.js';

describe('station > StationHistory', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | informa o preço da gasolina | espera sucesso', async () => {
        await apiStationPriceReport(xContext.stationId, { fuel: FuelEnum.GASOLINA, value: 6.19 });
    });

    it('Motorista | abre o histórico do posto | espera o preço informado', async () => {
        const history = await apiStationHistory(xContext.stationId, { days: 30 });

        expect(history).toEqual([expect.objectContaining({ fuel: 'gasolina', value: 6.19, source: 'driver' })]);
    });
});
