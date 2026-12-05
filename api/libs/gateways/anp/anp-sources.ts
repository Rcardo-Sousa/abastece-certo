/** Página de dados abertos onde a ANP lista os CSVs de preços. */
export const ANP_PRICES_PAGE =
    'https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis';

/**
 * Arquivos "últimas 4 semanas", atualizados toda semana. Os nomes dos CSVs da ANP
 * mudam (erros de digitação, espaços), por isso o link é procurado na página e
 * não fica fixo no código.
 */
const LATEST_FILE_PATTERNS = [/ultimas-4-semanas-gasolina-etanol\.csv$/i, /ultimas-4-semanas-diesel-gnv\.csv$/i];

/**
 * Links dos CSVs mensais (série histórica) dos últimos `months` meses, gasolina/etanol
 * e diesel/GNV. Os nomes variam ("10-gasolina-etanol.csv",
 * "09-dados-abertos-precos-2026-09-gasolina-etanol.csv"); o ano vem da pasta e o mês
 * do início do nome do arquivo.
 */
export function findMonthlyCsvLinks(html: string, months: number): string[] {
    const found = new Map<string, string>();
    for (const [, link = ''] of html.matchAll(/href="([^"]+\.csv)"/gi)) {
        const match = /\/dsan\/(\d{4})\/(\d{2})-[^/]*?(gasolina-etanol|diesel-gnv)[^/]*\.csv$/i.exec(link);
        if (!match) continue;
        const key = `${match[1]}-${match[2]}:${match[3]?.toLowerCase()}`;
        if (!found.has(key)) found.set(key, link);
    }
    const monthsWanted = [...new Set([...found.keys()].map((k) => k.split(':')[0] as string))]
        .sort((a, b) => a.localeCompare(b))
        .reverse()
        .slice(0, months);
    return [...found.entries()]
        .filter(([key]) => monthsWanted.includes(key.split(':')[0] as string))
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([, link]) => link);
}

/** Extrai da página os links dos CSVs "últimas 4 semanas". */
export function findLatestCsvLinks(html: string): string[] {
    const links = [...html.matchAll(/href="([^"]+\.csv)"/gi)].map((m) => m[1] ?? '');
    return LATEST_FILE_PATTERNS.map((pattern) => links.find((link) => pattern.test(link))).filter(
        (link): link is string => Boolean(link),
    );
}
