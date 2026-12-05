import { DashboardSortEnum } from '#lib/model/enums/dashboard-sort.enum.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { apiDashboardStations } from '../../@api/dashboard/api-dashboard-stations.js';

describe('dashboard > DashboardStations', () => {
    it('Visitante | ordena a tabela pelo preço | espera a página 1 do mais barato ao mais caro', async () => {
        const table = await apiDashboardStations({ fuel: FuelEnum.GASOLINA, sort: DashboardSortEnum.PRICE, page: 1 });

        expect(table).toMatchObject({ page: 1, pageSize: 20 });
        expect(table.rows.length).toBeLessThanOrEqual(20);
        expect(table.total).toBeGreaterThanOrEqual(table.rows.length);
        const values = table.rows.map((row) => row.value);
        expect(values).toEqual([...values].sort((a, b) => a - b));
    });
});
