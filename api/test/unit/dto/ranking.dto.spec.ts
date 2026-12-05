import { RankingDto } from '#apps/ranking/src/ranking/ranking.dto.js';
import { validateDto } from '../@helpers/validate-dto.js';

describe('RankingDto', () => {
    it('usa os padrões: gasolina, moto com 10 litros e 35 km/l, raio de 5 km', () => {
        const { instance, errors } = validateDto(RankingDto, { lat: '-15.6', lng: '-56.1' });
        expect(errors).toEqual([]);
        expect(instance).toMatchObject({ fuel: 'gasolina', liters: 10, kmPerLiter: 35, radius: 5000 });
    });

    it('rejeita combustível desconhecido com a lista dos aceitos', () => {
        const { errors } = validateDto(RankingDto, { lat: '-15.6', lng: '-56.1', fuel: 'querosene' });
        expect(errors).toEqual([
            'Parâmetro "fuel" deve ser um de: gasolina, gasolina_aditivada, etanol, diesel, diesel_s10, gnv.',
        ]);
    });
});
