import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationPriceReport } from '../../@api/station/api-station-price-report.js';
import { apiStations } from '../../@api/station/api-stations.js';

describe('station > Stations', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext();
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | informa o preço do etanol | espera sucesso', async () => {
        await apiStationPriceReport(xContext.stationId, { fuel: FuelEnum.ETANOL, value: 4.39 });
    });

    it('Motorista | busca postos ao redor | espera o posto, a distância e o preço', async () => {
        const stations = await apiStations({ lat: xContext.lat, lng: xContext.lng, radius: 100 });
        const station = stations.find((item) => item.id === xContext.stationId);

        expect(station).toMatchObject({ name: xContext.name, distanceMeters: 0, rating: { average: null, count: 0 } });
        expect(station?.prices).toEqual([expect.objectContaining({ fuel: 'etanol', value: 4.39, source: 'driver' })]);
    });
});
