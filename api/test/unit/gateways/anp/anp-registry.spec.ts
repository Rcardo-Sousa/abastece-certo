import { type AnpRegistryRaw, toAnpStation } from '#lib/gateways/anp/anp-registry.js';
import { prettyCompanyName } from '#lib/utils/pretty-company-name.js';

const raw: AnpRegistryRaw = {
    cnpj: '09001879000403',
    razaoSocial: 'COMERCIAL AMAZONIA DE PETROLEO LTDA',
    endereco: 'AVENIDA HISTORIADOR RUBENS DE MENDONCA,  1783',
    municipio: 'CUIABA',
    distribuidora: 'VIBRA',
    latitude: '-15.5829381',
    longitude: '-56.0789351',
    produtos: [{ produto: 'GASOLINA C COMUM' }, { produto: 'ETANOL HIDRATADO COMUM' }],
};

describe('toAnpStation', () => {
    it('converte o registro da API da ANP', () => {
        expect(toAnpStation(raw)).toEqual({
            cnpj: '09001879000403',
            name: 'Comercial Amazonia de Petroleo',
            brand: 'BR',
            address: 'Avenida Historiador Rubens de Mendonca, 1783',
            city: 'Cuiabá',
            lat: -15.5829381,
            lng: -56.0789351,
        });
    });

    it('traduz bandeira branca e escreve "s/n"', () => {
        const station = toAnpStation({
            ...raw,
            distribuidora: 'BANDEIRA BRANCA',
            endereco: 'AVENIDA JOÃO PONCE ARRUDA,  S/Nº',
        });
        expect(station?.brand).toBe('Bandeira branca');
        expect(station?.address).toBe('Avenida João Ponce Arruda, s/n');
    });

    it('ignora posto sem coordenada', () => {
        expect(toAnpStation({ ...raw, latitude: '', longitude: '' })).toBeNull();
    });

    it('ignora posto que só vende combustível de aviação', () => {
        expect(
            toAnpStation({ ...raw, produtos: [{ produto: 'JET A' }, { produto: 'GASOLINA DE AVIAÇÃO' }] }),
        ).toBeNull();
    });
});

describe('prettyCompanyName', () => {
    it('tira o sufixo da empresa e mantém siglas com número', () => {
        expect(prettyCompanyName('REDE DE POSTOS 3R LTDA - ME')).toBe('Rede de Postos 3R');
        expect(prettyCompanyName('AUTO POSTO SANTOS DUMONT EIRELI')).toBe('Auto Posto Santos Dumont');
    });
});
