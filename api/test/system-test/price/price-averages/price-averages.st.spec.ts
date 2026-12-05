import { apiPriceAverages } from '../../@api/price/api-price-averages.js';

describe('price > PriceAverages', () => {
    it('Motorista | consulta a média da região | espera uma média por combustível', async () => {
        const averages = await apiPriceAverages();

        expect(averages.length).toBeGreaterThan(0);
        for (const item of averages) {
            expect(item.average).toBeGreaterThan(0);
            expect(item.stations).toBeGreaterThan(0);
        }
        expect(new Set(averages.map((item) => item.fuel)).size).toBe(averages.length);
    });
});
