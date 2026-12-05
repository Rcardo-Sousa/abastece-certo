import { apiStationPriceReport } from '../../@api/station/api-station-price-report.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { expectApiError } from '../../@utils/expect-api-error.js';

describe('station > StationPriceReport@StationNotFound', () => {
    it('Motorista | informa preço de um posto que não existe | espera 404', async () => {
        const error = await expectApiError(() =>
            apiStationPriceReport('00000000-0000-4000-8000-000000000000', { fuel: FuelEnum.ETANOL, value: 4.39 }),
        );

        expect(error.response.status).toBe(404);
        expect(error.response.data.code).toBe('StationPriceReportService.STATION_NOT_FOUND');
    });
});
