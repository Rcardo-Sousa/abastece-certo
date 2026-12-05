import { CityEnum } from '#lib/model/enums/city.enum.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiPriceHistory } from '../../@api/price/api-price-history.js';

describe('price > PriceHistory', () => {
    it('Visitante | filtra gasolina em Cuiabá nos últimos 180 dias | espera semanas em ordem', async () => {
        const history = await apiPriceHistory({ days: 180, city: CityEnum.CUIABA, fuel: FuelEnum.GASOLINA });

        expect(history.every((item) => item.fuel === FuelEnum.GASOLINA)).toBe(true);
        expect(history.map((item) => item.week)).toEqual(history.map((item) => item.week).sort());
        for (const item of history) expect(item.min).toBeLessThanOrEqual(item.max);
    });
});
