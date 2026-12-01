import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import type { DataSource } from 'typeorm';
import type { Env } from '../config/env.js';
import { decodeCsv, parseAnpPrices, type AnpPriceRow } from './anp-csv.js';
import { type AnpStation, fetchAnpRegistry } from './anp-registry.js';
import { ANP_PRICES_PAGE, findMonthlyCsvLinks, resolveCsvUrls } from './anp-sources.js';
import { PriceCache } from '../cache/price-cache.service.js';
import { fetchWithRetry } from '../common/http.js';
import { matchStations } from './station-matcher.js';

/** Chave do pg_advisory_lock que impede duas importações ao mesmo tempo. */
const IMPORT_LOCK_KEY = 4_242_001;

export interface RegistrySummary {
  registry: number;
  linked: number;
  created: number;
}

export interface PricesSummary {
  rows: number;
  inserted: number;
  /** CNPJs com preço que não estão em nenhum posto do mapa. */
  unknownCnpjs: number;
}

export type ImportSummary = RegistrySummary & PricesSummary;

@Injectable()
export class AnpImportService {
  private readonly logger = new Logger(AnpImportService.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly config: ConfigService<Env, true>,
    private readonly cache: PriceCache,
  ) {}

  /**
   * Cadastro da ANP → liga/cria postos → preços pelo CNPJ.
   * Devolve null se outra importação já estiver rodando.
   */
  run(): Promise<ImportSummary | null> {
    return this.withLock(async () => {
      const registry = await this.syncRegistry();
      const prices = await this.importPrices();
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
   * Histórico: importa os CSVs mensais da ANP dos últimos `months` meses (dados reais,
   * os mesmos da pesquisa semanal). Rodar depois de `run()`, que liga os CNPJs aos postos.
   */
  runHistory(months: number): Promise<PricesSummary | null> {
    return this.withLock(async () => {
      const html = await (await fetchWithRetry(ANP_PRICES_PAGE)).text();
      const urls = findMonthlyCsvLinks(html, months);
      if (urls.length === 0) throw new Error(`Nenhum CSV mensal encontrado em ${ANP_PRICES_PAGE}.`);
      const total: PricesSummary = { rows: 0, inserted: 0, unknownCnpjs: 0 };
      for (const url of urls) {
        const summary = await this.savePrices(await this.downloadPrices(url));
        total.rows += summary.rows;
        total.inserted += summary.inserted;
      }
      this.logger.log(`Histórico ANP: ${total.inserted} preços novos de ${total.rows} linhas em ${urls.length} arquivos.`);
      return total;
    });
  }

  /** Lock no próprio PostgreSQL: atômico e vale entre processos (API e scripts). */
  private async withLock<T>(task: () => Promise<T>): Promise<T | null> {
    const lockRunner = this.dataSource.createQueryRunner();
    await lockRunner.connect();
    try {
      const [{ locked }] = (await lockRunner.query(
        'SELECT pg_try_advisory_lock($1) AS locked',
        [IMPORT_LOCK_KEY],
      )) as Array<{ locked: boolean }>;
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

  /** Atualiza os postos a partir do cadastro de revendedores da ANP. */
  async syncRegistry(): Promise<RegistrySummary> {
    // Baixa antes de abrir a transação: nunca segurar conexão esperando HTTP.
    const anp = await fetchAnpRegistry();
    const existing = (
      (await this.dataSource.query(
        `SELECT id, cnpj, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng
           FROM stations`,
      )) as Array<{ id: string; cnpj: string | null; lat: number; lng: number }>
    ).map((s) => ({ ...s, lat: Number(s.lat), lng: Number(s.lng) }));

    const { links, creates } = matchStations(anp, existing);
    const byCnpj = new Map(anp.map((s) => [s.cnpj, s]));

    await this.dataSource.transaction(async (manager) => {
      for (const [cnpj, stationId] of links) {
        const s = byCnpj.get(cnpj) as AnpStation;
        // O OSM costuma ter o nome fantasia ("Posto Papito"): só usa a razão social
        // se não houver nome. Bandeira e endereço da ANP são os oficiais e atuais.
        await manager.query(
          `UPDATE stations
              SET cnpj = $2, brand = $3, address = $4, city = $5,
                  name = COALESCE(name, $6), updated_at = now()
            WHERE id = $1`,
          [stationId, cnpj, s.brand, s.address, s.city, s.name],
        );
      }
      for (const s of creates) {
        await manager.query(
          `INSERT INTO stations (source, cnpj, name, brand, address, city, location)
           VALUES ('anp', $1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography)
           ON CONFLICT (cnpj) DO UPDATE SET
             brand = EXCLUDED.brand, address = EXCLUDED.address,
             city = EXCLUDED.city, updated_at = now()`,
          [s.cnpj, s.name, s.brand, s.address, s.city, s.lng, s.lat],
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
    await this.cache.invalidate();

    return { registry: anp.length, linked: links.size, created: creates.length };
  }

  /** Baixa os CSVs de preços e grava os novos; reimportar não duplica. */
  async importPrices(): Promise<PricesSummary> {
    const urls = await resolveCsvUrls(this.config.get('ANP_CSV_URLS', { infer: true }));
    const rows: AnpPriceRow[] = [];
    for (const url of urls) rows.push(...(await this.downloadPrices(url)));
    return this.savePrices(rows);
  }

  private async downloadPrices(url: string): Promise<AnpPriceRow[]> {
    const bytes = new Uint8Array(await (await fetchWithRetry(url)).arrayBuffer());
    const parsed = parseAnpPrices(decodeCsv(bytes));
    this.logger.log(`${parsed.length} preços de Cuiabá/VG em ${url}`);
    return parsed;
  }

  /** Grava preços da ANP ligando pelo CNPJ; os que já existem são ignorados. */
  async savePrices(rows: AnpPriceRow[]): Promise<PricesSummary> {
    if (rows.length === 0) return { rows: 0, inserted: 0, unknownCnpjs: 0 };

    const inserted = (await this.dataSource.query(
      `INSERT INTO prices (station_id, fuel, value, collected_on, source)
       SELECT s.id, r.fuel, r.value, r.collected_on, 'anp'
         FROM unnest($1::text[], $2::text[], $3::numeric[], $4::date[])
              AS r (cnpj, fuel, value, collected_on)
         JOIN stations s ON s.cnpj = r.cnpj
       ON CONFLICT (station_id, fuel, source, collected_on) DO NOTHING
       RETURNING id`,
      [
        rows.map((r) => r.cnpj),
        rows.map((r) => r.fuel),
        rows.map((r) => r.value),
        rows.map((r) => r.collectedOn),
      ],
    )) as unknown[];

    if (inserted.length > 0) await this.cache.invalidate();

    const cnpjs = [...new Set(rows.map((r) => r.cnpj))];
    const known = (await this.dataSource.query(
      'SELECT cnpj FROM stations WHERE cnpj = ANY($1)',
      [cnpjs],
    )) as unknown[];

    return { rows: rows.length, inserted: inserted.length, unknownCnpjs: cnpjs.length - known.length };
  }
}
