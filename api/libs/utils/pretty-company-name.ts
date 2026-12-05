import { titleCase } from './title-case.js';

const COMPANY_SUFFIXES = /(\s*-\s*|\s+)(LTDA|EIRELI|EPP|ME|S\/A|S\.A\.?|SA)\.?$/i;

/** "REDE DE POSTOS 3R LTDA - ME" → "Rede de Postos 3R". */
export function prettyCompanyName(razaoSocial: string): string {
    let name = razaoSocial.trim();
    while (COMPANY_SUFFIXES.test(name)) name = name.replace(COMPANY_SUFFIXES, '');
    // Mantém siglas com dígito em maiúsculas (3R, F1).
    return titleCase(name).replace(/\b(\d+[a-z]+|[a-z]+\d+)\b/g, (word) => word.toUpperCase());
}
