import { toStationInput } from '#lib/gateways/overpass/overpass-stations.js';

describe('toStationInput', () => {
    it('usa lat/lon de um node e monta o endereço', () => {
        expect(
            toStationInput({
                type: 'node',
                id: 1,
                lat: -15.6,
                lon: -56.1,
                tags: {
                    name: ' Posto Papai ',
                    brand: 'Shell',
                    'addr:street': 'Av. do CPA',
                    'addr:housenumber': '100',
                    'addr:city': 'Cuiabá',
                },
            }),
        ).toEqual({
            osmRef: 'node/1',
            name: 'Posto Papai',
            brand: 'Shell',
            address: 'Av. do CPA, 100',
            city: 'Cuiabá',
            lat: -15.6,
            lng: -56.1,
        });
    });

    it('usa o centro de um way e aceita postos sem tags', () => {
        expect(toStationInput({ type: 'way', id: 2, center: { lat: -15.7, lon: -56.2 } })).toEqual({
            osmRef: 'way/2',
            name: null,
            brand: null,
            address: null,
            city: null,
            lat: -15.7,
            lng: -56.2,
        });
    });

    it('ignora elementos sem coordenada', () => {
        expect(toStationInput({ type: 'relation', id: 3 })).toBeNull();
    });
});
