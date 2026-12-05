import { StationsDto } from '#apps/station/src/stations/stations.dto.js';
import { STATION_DEFAULT_RADIUS_METERS } from '#lib/model/constants/station.constants.js';
import { validateDto } from '../@helpers/validate-dto.js';

describe('StationsDto', () => {
    it('converte lat, lng e radius da query string', () => {
        const { instance, errors } = validateDto(StationsDto, { lat: '-15.6', lng: '-56.09', radius: '3000' });
        expect(errors).toEqual([]);
        expect(instance).toMatchObject({ lat: -15.6, lng: -56.09, radius: 3000 });
    });

    it('usa o raio padrão quando radius não vem', () => {
        expect(validateDto(StationsDto, { lat: '-15.6', lng: '-56.09' }).instance.radius).toBe(
            STATION_DEFAULT_RADIUS_METERS,
        );
    });

    it.each([
        [{ lng: '-56' }, 'lat'],
        [{ lat: 'abc', lng: '-56' }, 'lat'],
        [{ lat: '-91', lng: '-56' }, 'lat'],
        [{ lat: '-15', lng: '' }, 'lng'],
        [{ lat: '-15', lng: '-56', radius: '50' }, 'radius'],
        [{ lat: '-15', lng: '-56', radius: '999999' }, 'radius'],
    ])('rejeita %j (parâmetro %s)', (query, param) => {
        const { errors } = validateDto(StationsDto, query);
        expect(errors).toHaveLength(1);
        expect(errors[0]).toContain(`"${param}"`);
    });
});
