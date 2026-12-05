import type { SandboxGenerateTestContext } from '#apps/sandbox/src/sandbox-generate-test-context/sandbox-generate-test-context.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiRanking } from '../../@api/ranking/api-ranking.js';
import { apiSandboxCleanTestContext } from '../../@api/sandbox/api-sandbox-clean-test-context.js';
import { apiSandboxGenerateTestContext } from '../../@api/sandbox/api-sandbox-generate-test-context.js';
import { apiStationPriceReport } from '../../@api/station/api-station-price-report.js';

describe('ranking > Ranking', () => {
    let xContext: SandboxGenerateTestContext;

    it('Criar um posto de teste | Sandbox', async () => {
        xContext = await apiSandboxGenerateTestContext({ lat: -13.8, lng: -58.9 });
    });

    afterAll(async () => {
        if (xContext) await apiSandboxCleanTestContext({ stationId: xContext.stationId });
    });

    it('Motorista | informa o preço do GNV | espera sucesso', async () => {
        await apiStationPriceReport(xContext.stationId, { fuel: FuelEnum.GNV, value: 4.99 });
    });

    it('Motorista | pede o ranking perto do posto | espera custo = abastecimento + ida e volta', async () => {
        const ranking = await apiRanking({
            lat: xContext.lat,
            lng: xContext.lng,
            radius: 100,
            fuel: FuelEnum.GNV,
            liters: 10,
            kmPerLiter: 12,
        });

        expect(ranking.params).toEqual({ liters: 10, kmPerLiter: 12 });
        const [best] = ranking.items;
        expect(best).toMatchObject({
            rank: 1,
            id: xContext.stationId,
            price: 4.99,
            fillCost: 49.9,
            confidence: 'alta',
        });
        // A posição é arredondada para ~100 m (cache compartilhado), então o trajeto é pequeno, mas não zero.
        expect(best?.distanceMeters).toBeLessThanOrEqual(100);
        expect(best?.totalCost).toBeCloseTo((best?.fillCost ?? 0) + (best?.tripCost ?? 0), 2);
        expect(ranking.reference).toMatchObject({ id: xContext.stationId, totalCost: best?.totalCost });
    });
});
