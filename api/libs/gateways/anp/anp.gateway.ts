import { Injectable, Logger } from '@nestjs/common';
import { fetchWithRetry, type FetchRetryOptions } from '../base/fetch-with-retry.js';
import { type AnpPriceRow, decodeCsv, parseAnpPrices } from './anp-prices-csv.js';
import { ANP_CITIES, ANP_STATE } from './anp-region.js';
import { type AnpRegistryPage, type AnpStation, ANP_REGISTRY_URL, toAnpStation } from './anp-registry.js';
import { ANP_PRICES_PAGE, findLatestCsvLinks, findMonthlyCsvLinks } from './anp-sources.js';

/**
 * Cliente da ANP: cadastro de revendedores (API pública) e CSVs de preços (dados abertos).
 * Só baixa e converte; o que fazer com os dados é do domínio (`domain/anp-import`).
 */
@Injectable()
export class AnpGateway {
    private readonly logger = new Logger(AnpGateway.name);

    /** `fetchOptions` existe para os testes trocarem o fetch e a espera entre tentativas. */
    constructor(private readonly fetchOptions: FetchRetryOptions = {}) {}

    /** Cadastro de postos de Cuiabá e Várzea Grande, página por página. */
    async fetchRegistry(): Promise<AnpStation[]> {
        const stations: AnpStation[] = [];
        for (const city of ANP_CITIES) {
            let page = 1;
            let totalPages = 1;
            do {
                const url = `${ANP_REGISTRY_URL}?${new URLSearchParams({
                    uf: ANP_STATE,
                    municipio: city,
                    numeropagina: String(page),
                })}`;
                const body = (await (await fetchWithRetry(url, this.fetchOptions)).json()) as AnpRegistryPage;
                for (const raw of body.data ?? []) {
                    const station = toAnpStation(raw);
                    if (station) stations.push(station);
                }
                totalPages = body.searchPageFilter?.totalPagina ?? 1;
                page++;
            } while (page <= totalPages);
        }
        return stations;
    }

    /**
     * CSVs de preços a importar: os configurados em ANP_CSV_URLS, se houver;
     * senão, os "últimas 4 semanas" encontrados na página da ANP.
     */
    async findLatestPriceCsvUrls(configured: string[] = []): Promise<string[]> {
        if (configured.length > 0) return configured;

        const links = findLatestCsvLinks(await this.fetchPricesPage());
        if (links.length === 0) {
            throw new Error(
                `Nenhum CSV "últimas 4 semanas" encontrado em ${ANP_PRICES_PAGE}. ` +
                    'A ANP pode ter mudado a página: informe as URLs em ANP_CSV_URLS.',
            );
        }
        return links;
    }

    /** CSVs mensais (série histórica) dos últimos `months` meses. */
    async findMonthlyPriceCsvUrls(months: number): Promise<string[]> {
        const links = findMonthlyCsvLinks(await this.fetchPricesPage(), months);
        if (links.length === 0) throw new Error(`Nenhum CSV mensal encontrado em ${ANP_PRICES_PAGE}.`);
        return links;
    }

    /** Baixa um CSV de preços e devolve só as linhas de Cuiabá e Várzea Grande. */
    async downloadPrices(url: string): Promise<AnpPriceRow[]> {
        const bytes = new Uint8Array(await (await fetchWithRetry(url, this.fetchOptions)).arrayBuffer());
        const rows = parseAnpPrices(decodeCsv(bytes));
        this.logger.log(`${rows.length} preços de Cuiabá/VG em ${url}`);
        return rows;
    }

    private async fetchPricesPage(): Promise<string> {
        return (await fetchWithRetry(ANP_PRICES_PAGE, this.fetchOptions)).text();
    }
}
