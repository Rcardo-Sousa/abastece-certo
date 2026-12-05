import { decodeCsv, parseAnpPrices, parseCsvLine } from '#lib/gateways/anp/anp-prices-csv.js';

const HEADER =
    'Regiao - Sigla;Estado - Sigla;Municipio;Revenda;CNPJ da Revenda;Nome da Rua;Numero Rua;' +
    'Complemento;Bairro;Cep;Produto;Data da Coleta;Valor de Venda;Valor de Compra;' +
    'Unidade de Medida;Bandeira';

function line(overrides: Partial<Record<'uf' | 'city' | 'product' | 'date' | 'value', string>>) {
    const { uf = 'MT', city = 'CUIABA', product = 'GASOLINA', date = '25/11/2026', value = '6,49' } = overrides;
    return `CO;${uf};${city};POSTO X LTDA; 09.001.879/0006-75;RUA A;810;;CENTRO;78020-290;${product};${date};${value};;R$ / litro;BRANCA`;
}

const csv = (...lines: string[]) => [HEADER, ...lines].join('\r\n');

describe('parseCsvLine', () => {
    it('respeita ; dentro de aspas', () => {
        expect(parseCsvLine('a;"LOTE: 04;";c')).toEqual(['a', 'LOTE: 04;', 'c']);
    });

    it('entende aspas escapadas', () => {
        expect(parseCsvLine('"ATEM""S";b')).toEqual(['ATEM"S', 'b']);
    });
});

describe('parseAnpPrices', () => {
    it('lê uma linha válida: vírgula decimal, data e CNPJ só com dígitos', () => {
        expect(parseAnpPrices(csv(line({})))).toEqual([
            { cnpj: '09001879000675', fuel: 'gasolina', value: 6.49, collectedOn: '2026-11-25' },
        ]);
    });

    it('aceita Várzea Grande com acento e caixa diferente', () => {
        expect(parseAnpPrices(csv(line({ city: 'Várzea Grande' })))).toHaveLength(1);
    });

    it('normaliza os produtos da ANP', () => {
        const rows = parseAnpPrices(
            csv(
                line({ product: 'GASOLINA ADITIVADA' }),
                line({ product: 'ETANOL' }),
                line({ product: 'DIESEL S10' }),
                line({ product: 'GNV', value: '4,99' }),
            ),
        );
        expect(rows.map((r) => r.fuel)).toEqual(['gasolina_aditivada', 'etanol', 'diesel_s10', 'gnv']);
    });

    it('descarta outra UF, outra cidade, produto desconhecido e valor absurdo', () => {
        expect(
            parseAnpPrices(
                csv(
                    line({ uf: 'GO' }),
                    line({ city: 'RONDONOPOLIS' }),
                    line({ product: 'QUEROSENE' }),
                    line({ value: '64,90' }),
                    line({ value: '0,65' }),
                    line({ date: '2026-11-25' }),
                ),
            ),
        ).toEqual([]);
    });

    it('falha com mensagem clara se faltar coluna', () => {
        expect(() => parseAnpPrices('Municipio;Produto\nCUIABA;GASOLINA')).toThrow('CSV da ANP sem as colunas');
    });
});

describe('decodeCsv', () => {
    it('remove o BOM do UTF-8', () => {
        const bytes = new TextEncoder().encode('﻿Município');
        expect(decodeCsv(bytes)).toBe('Município');
    });

    it('cai para latin1 quando o arquivo não é UTF-8', () => {
        const latin1 = Uint8Array.from([0x4d, 0x75, 0x6e, 0x69, 0x63, 0xed, 0x70, 0x69, 0x6f]);
        expect(decodeCsv(latin1)).toBe('Município');
    });
});
