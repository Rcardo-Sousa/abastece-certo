import { type ExistingStation, matchStations } from '#domain/anp-import/station-matcher.js';
import type { AnpStation } from '#lib/gateways/anp/anp-registry.js';
import { distanceMeters } from '#lib/utils/distance-meters.js';

/** ~0,0009° de latitude ≈ 100 m. */
const METER = 0.0009 / 100;

function anp(cnpj: string, lat: number, lng = -56.1): AnpStation {
    return { cnpj, name: 'Posto', brand: 'BR', address: null, city: 'Cuiabá', lat, lng };
}

function osm(id: string, lat: number, cnpj: string | null = null): ExistingStation {
    return { id, cnpj, lat, lng: -56.1 };
}

describe('matchStations', () => {
    const base = -15.6;

    it('liga ao posto do mapa a até 100 m', () => {
        const result = matchStations([anp('1', base)], [osm('a', base + 40 * METER)]);
        expect(result.links.get('1')).toBe('a');
        expect(result.creates).toEqual([]);
    });

    it('cria posto novo quando o mais próximo está a mais de 100 m', () => {
        const result = matchStations([anp('1', base)], [osm('a', base + 150 * METER)]);
        expect(result.links.size).toBe(0);
        expect(result.creates.map((s) => s.cnpj)).toEqual(['1']);
    });

    it('usa o CNPJ já ligado, mesmo longe', () => {
        const result = matchStations([anp('1', base)], [osm('a', base + 900 * METER, '1')]);
        expect(result.links.get('1')).toBe('a');
    });

    it('não liga a um posto que já tem outro CNPJ', () => {
        const result = matchStations([anp('1', base)], [osm('a', base, '2')]);
        expect(result.creates.map((s) => s.cnpj)).toEqual(['1']);
    });

    it('um para um: dois postos da ANP não disputam o mesmo ponto do mapa', () => {
        const result = matchStations(
            [anp('longe', base + 60 * METER), anp('perto', base + 10 * METER)],
            [osm('a', base)],
        );
        expect(result.links.get('perto')).toBe('a');
        expect(result.creates.map((s) => s.cnpj)).toEqual(['longe']);
    });
});

describe('distanceMeters', () => {
    it('mede ~111 km por grau de latitude', () => {
        const d = distanceMeters({ lat: 0, lng: 0 }, { lat: 1, lng: 0 });
        expect(Math.round(d / 1000)).toBe(111);
    });
});
