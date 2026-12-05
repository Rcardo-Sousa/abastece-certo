import { StationRateDto } from '#apps/station/src/station-rate/station-rate.dto.js';
import { validateDto } from '../@helpers/validate-dto.js';

describe('StationRateDto', () => {
    it.each([1, 5])('aceita %i estrela(s)', (stars) => {
        expect(validateDto(StationRateDto, { stars }).errors).toEqual([]);
    });

    it.each([[{ stars: 0 }], [{ stars: 6 }], [{ stars: 3.5 }], [{ stars: '4' }], [{}]])('rejeita %j', (body) => {
        expect(validateDto(StationRateDto, body).errors).toEqual(['"stars" deve ser um número inteiro de 1 a 5.']);
    });
});
