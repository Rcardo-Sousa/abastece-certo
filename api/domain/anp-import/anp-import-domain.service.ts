import { Injectable, Logger } from '@nestjs/common';
import { In } from 'typeorm';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { customConfigAnp } from '#lib/shared/custom-config/custom-config.anp.js';
import type { AnpPriceRow } from '#lib/gateways/anp/anp-prices-csv.js';
import type { AnpStation } from '#lib/gateways/anp/anp-registry.js';
import { AnpGateway } from '#lib/gateways/anp/anp.gateway.js';
import { PriceCacheDomainService } from '#domain/price-cache/price-cache-domain.service.js';
import type { AnpImportSummary, AnpPricesSummary, AnpRegistrySummary } from './anp-import.domain.js';
import { type ExistingStation, matchStations } from './station-matcher.js';

/** Chave do pg_advisory_lock que impede duas importações ao mesmo tempo. */
const IMPORT_LOCK_KEY = 4_242_001;

/**
 * Importação da ANP: cadastro de revendedores → liga/cria postos → preços pelo CNPJ.
 * Usada pelo job diário e pelos comandos `npm run anp:import` e `npm run anp:history`.
 */
@Injectable()
export class AnpImportDomainService {
    private readonly logger = new Logger(AnpImportDomainService.name);

    constructor(
        private readonly stationRepository: StationRepository,
        private readonly anpGateway: AnpGateway,
        private readonly priceCacheDomainService: PriceCacheDomainService,
    ) {}

    /** Cadastro e preços das últimas 4 semanas. Devolve null se outra importação já estiver rodando. */
    run(): Promise<AnpImportSummary | null> {
        return this.withLock(async () => {
            const registry = await this.syncRegistry();
            const prices = await this.importLatestPrices();
            const summary = { ...registry, ...prices };
            this.logger.log(
                `ANP: ${summary.registry} postos no cadastro (${summary.linked} ligados ao mapa, ` +
                    `${summary.created} novos); ${summary.inserted} preços novos de ${summary.rows} ` +
                    `linhas; ${summary.unknownCnpjs} CNPJs com preço fora do cadastro.`,
            );
            return summary;
        });
    }

    /**
     * Histórico: importa os CSVs mensais dos últimos `months` meses (dados reais, os
     * mesmos da pesquisa semanal). Rodar depois de `run()`, que liga os CNPJs aos postos.
     */
    runHistory(months: number): Promise<AnpPricesSummary | null> {
        return this.withLock(async () => {
            const urls = await this.anpGateway.findMonthlyPriceCsvUrls(months);
            const total: AnpPricesSummary = { rows: 0, inserted: 0, unknownCnpjs: 0 };
            for (const url of urls) {
                const summary = await this.savePrices(await this.anpGateway.downloadPrices(url));
                total.rows += summary.rows;
                total.inserted += summary.inserted;
            }
            this.logger.log(
                `Histórico ANP: ${total.inserted} preços novos de ${total.rows} linhas em ${urls.length} arquivos.`,
            );
            return total;
        });
    }

    /** Grava preços da ANP ligando pelo CNPJ; os que já existem são ignorados (reimportar não duplica). */
    async savePrices(rows: AnpPriceRow[]): Promise<AnpPricesSummary> {
        if (rows.length === 0) return { rows: 0, inserted: 0, unknownCnpjs: 0 };

        const inserted: unknown[] = await this.stationRepository.query(
            `INSERT INTO prices (station_id, fuel, value, collected_on, source)
             SELECT s.id, r.fuel, r.value, r.collected_on, 'anp'
               FROM unnest($1::text[], $2::text[], $3::numeric[], $4::date[])
                    AS r (cnpj, fuel, value, collected_on)
               JOIN stations s ON s.cnpj = r.cnpj
             ON CONFLICT (station_id, fuel, source, collected_on) DO NOTHING
             RETURNING id`,
            [
                rows.map((row) => row.cnpj),
                rows.map((row) => row.fuel),
                rows.map((row) => row.value),
                rows.map((row) => row.collectedOn),
            ],
        );

        if (inserted.length > 0) await this.priceCacheDomainService.invalidate();

        const cnpjs = [...new Set(rows.map((row) => row.cnpj))];
        const known = await this.stationRepository.countBy({ cnpj: In(cnpjs) });

        return { rows: rows.length, inserted: inserted.length, unknownCnpjs: cnpjs.length - known };
    }

    /** Atualiza os postos a partir do cadastro de revendedores da ANP. */
    private async syncRegistry(): Promise<AnpRegistrySummary> {
        // Baixa antes de abrir a transação: nunca segurar conexão esperando HTTP.
        const anpStations = await this.anpGateway.fetchRegistry();
        const existing = await this.findExistingStations();

        const { links, creates } = matchStations(anpStations, existing);
        const byCnpj = new Map(anpStations.map((station) => [station.cnpj, station]));

        await this.stationRepository.manager.transaction(async (manager) => {
            for (const [cnpj, stationId] of links) {
                const station = byCnpj.get(cnpj) as AnpStation;
                // O OSM costuma ter o nome fantasia ("Posto Papito"): só usa a razão social
                // se não houver nome. Bandeira e endereço da ANP são os oficiais e atuais.
                await manager.query(
                    `UPDATE stations
                        SET cnpj = $2, brand = $3, address = $4, city = $5,
                            name = COALESCE(name, $6), updated_at = now()
                      WHERE id = $1`,
                    [stationId, cnpj, station.brand, station.address, station.city, station.name],
                );
            }
            for (const station of creates) {
                await manager.query(
                    `INSERT INTO stations (source, cnpj, name, brand, address, city, location)
                     VALUES ('anp', $1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography)
                     ON CONFLICT (cnpj) DO UPDATE SET
                       brand = EXCLUDED.brand, address = EXCLUDED.address,
                       city = EXCLUDED.city, updated_at = now()`,
                    [
                        station.cnpj,
                        station.name,
                        station.brand,
                        station.address,
                        station.city,
                        station.lng,
                        station.lat,
                    ],
                );
            }
            // Postos só do OSM quase nunca trazem a cidade: herdam a do posto mais próximo
            // que tem (a ANP informa a cidade de todos os dela).
            await manager.query(
                `UPDATE stations s
                    SET city = (SELECT t.city FROM stations t WHERE t.city IS NOT NULL
                                 ORDER BY t.location <-> s.location LIMIT 1)
                  WHERE s.city IS NULL`,
            );
        });
        await this.priceCacheDomainService.invalidate();

        return { registry: anpStations.length, linked: links.size, created: creates.length };
    }

    /** Baixa os CSVs "últimas 4 semanas" (ou os de ANP_CSV_URLS) e grava os preços novos. */
    private async importLatestPrices(): Promise<AnpPricesSummary> {
        const urls = await this.anpGateway.findLatestPriceCsvUrls(customConfigAnp().anp.csvUrls);
        const rows: AnpPriceRow[] = [];
        for (const url of urls) rows.push(...(await this.anpGateway.downloadPrices(url)));
        return this.savePrices(rows);
    }

    private async findExistingStations(): Promise<ExistingStation[]> {
        const rows: Array<{ id: string; cnpj: string | null; lat: number; lng: number }> =
            await this.stationRepository.query(
                `SELECT id, cnpj, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM stations`,
            );
        return rows.map((row) => ({ ...row, lat: Number(row.lat), lng: Number(row.lng) }));
    }

    /** Lock no próprio PostgreSQL: atômico e vale entre processos (API e comandos). */
    private async withLock<T>(task: () => Promise<T>): Promise<T | null> {
        const lockRunner = this.stationRepository.manager.connection.createQueryRunner();
        await lockRunner.connect();
        try {
            const [{ locked }]: Array<{ locked: boolean }> = await lockRunner.query(
                'SELECT pg_try_advisory_lock($1) AS locked',
                [IMPORT_LOCK_KEY],
            );
            if (!locked) {
                this.logger.warn('Importação da ANP já em andamento; ignorando esta.');
                return null;
            }
            try {
                return await task();
            } finally {
                await lockRunner.query('SELECT pg_advisory_unlock($1)', [IMPORT_LOCK_KEY]);
            }
        } finally {
            await lockRunner.release();
        }
    }
}
