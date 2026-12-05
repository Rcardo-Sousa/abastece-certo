import { MAX_PRICE, MIN_PRICE } from '#lib/model/constants/price.constants.js';
import type { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { normalizeKey } from '#lib/utils/normalize-key.js';
import { onlyDigits } from '#lib/utils/only-digits.js';
import { fuelFromAnpProduct } from './anp-fuel.js';
import { ANP_CITIES, ANP_STATE } from './anp-region.js';

export interface AnpPriceRow {
    cnpj: string;
    fuel: FuelEnum;
    value: number;
    /** "AAAA-MM-DD" */
    collectedOn: string;
}

const REQUIRED_COLUMNS = [
    'Estado - Sigla',
    'Municipio',
    'CNPJ da Revenda',
    'Produto',
    'Data da Coleta',
    'Valor de Venda',
] as const;

/** A ANP já publicou em UTF-8 e em latin1; tenta UTF-8 primeiro. */
export function decodeCsv(bytes: Uint8Array): string {
    let text: string;
    try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
        text = new TextDecoder('latin1').decode(bytes);
    }
    return text.replace(/^﻿/, '');
}

/** Uma linha CSV com ';', respeitando campos entre aspas (ex.: "LOTE: 04;"). */
export function parseCsvLine(line: string, separator = ';'): string[] {
    const fields: string[] = [];
    let field = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (quoted) {
            if (char === '"' && line[i + 1] === '"') {
                field += '"';
                i++;
            } else if (char === '"') {
                quoted = false;
            } else {
                field += char;
            }
        } else if (char === '"') {
            quoted = true;
        } else if (char === separator) {
            fields.push(field);
            field = '';
        } else {
            field += char;
        }
    }
    fields.push(field);
    return fields;
}

/** "6,49" → 6.49 */
function parseDecimal(raw: string): number {
    return Number(raw.trim().replace(/\./g, '').replace(',', '.'));
}

/** "25/11/2026" → "2026-11-25" */
function parseDate(raw: string): string | null {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
    return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
}

/**
 * Lê o CSV de preços da ANP e devolve só os de Cuiabá e Várzea Grande.
 * Linhas com produto desconhecido, data inválida ou valor absurdo são descartadas.
 */
export function parseAnpPrices(text: string): AnpPriceRow[] {
    const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
    const header = parseCsvLine(lines[0] ?? '').map((h) => h.trim());
    const index = Object.fromEntries(REQUIRED_COLUMNS.map((column) => [column, header.indexOf(column)])) as Record<
        (typeof REQUIRED_COLUMNS)[number],
        number
    >;

    const missing = REQUIRED_COLUMNS.filter((column) => index[column] < 0);
    if (missing.length > 0) {
        throw new Error(`CSV da ANP sem as colunas: ${missing.join(', ')}`);
    }

    const cities = new Set<string>(ANP_CITIES);
    const rows: AnpPriceRow[] = [];

    for (const line of lines.slice(1)) {
        const f = parseCsvLine(line);
        if (normalizeKey(f[index['Estado - Sigla']] ?? '') !== ANP_STATE) continue;
        if (!cities.has(normalizeKey(f[index.Municipio] ?? ''))) continue;

        const fuel = fuelFromAnpProduct(f[index.Produto] ?? '');
        const collectedOn = parseDate(f[index['Data da Coleta']] ?? '');
        const value = parseDecimal(f[index['Valor de Venda']] ?? '');
        const cnpj = onlyDigits(f[index['CNPJ da Revenda']] ?? '');

        if (!fuel || !collectedOn || cnpj.length !== 14) continue;
        if (!Number.isFinite(value) || value < MIN_PRICE || value > MAX_PRICE) continue;

        rows.push({ cnpj, fuel, value, collectedOn });
    }
    return rows;
}
