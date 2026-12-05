import { expectApiError } from '../../@utils/expect-api-error.js';
import { apiStationHistory } from '../../@api/station/api-station-history.js';

describe('station > StationHistory@StationNotFound', () => {
    it('Motorista | abre o histórico de um posto que não existe | espera 404', async () => {
        const error = await expectApiError(() => apiStationHistory('00000000-0000-4000-8000-000000000000'));

        expect(error.response.status).toBe(404);
        expect(error.response.data.code).toBe('StationHistoryService.STATION_NOT_FOUND');
        expect(error.response.data.message).toBe('Posto não encontrado.');
    });
});
