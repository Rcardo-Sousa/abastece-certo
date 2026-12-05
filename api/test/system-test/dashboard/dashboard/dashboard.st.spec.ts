import { CityEnum } from '#lib/model/enums/city.enum.js';
import { apiDashboard } from '../../@api/dashboard/api-dashboard.js';

describe('dashboard > Dashboard', () => {
    it('Visitante | abre o painel de Cuiabá | espera números coerentes e o filtro de volta', async () => {
        const dashboard = await apiDashboard({ days: 90, city: CityEnum.CUIABA });

        expect(dashboard.filter).toEqual({ days: 90, city: CityEnum.CUIABA });
        expect(dashboard.totals.withPrice).toBeLessThanOrEqual(dashboard.totals.stations);
        expect(dashboard.totals.fresh).toBeLessThanOrEqual(dashboard.totals.withPrice);
        for (const fuel of dashboard.fuels) {
            expect(fuel.cheapest.value).toBe(fuel.min);
            expect(fuel.priciest.value).toBe(fuel.max);
        }
        expect(dashboard.byCity.map((item) => item.city)).toContain(CityEnum.CUIABA);
    });
});
