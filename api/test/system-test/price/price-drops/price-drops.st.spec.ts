import { apiPriceDrops } from '../../@api/price/api-price-drops.js';

describe('price > PriceDrops', () => {
    it('Visitante | consulta as quedas de preço | espera só quedas, a maior primeiro', async () => {
        const drops = await apiPriceDrops({ days: 180 });

        expect(drops.length).toBeLessThanOrEqual(20);
        for (const drop of drops) expect(drop.current).toBeLessThan(drop.previous);
        expect(drops.map((drop) => drop.diff)).toEqual(drops.map((drop) => drop.diff).sort((a, b) => a - b));
    });
});
