import { Test } from '@nestjs/testing';
import type { INestApplicationContext } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AnpImportService } from '../src/anp/anp-import.service.js';
import type { AnpPriceRow } from '../src/anp/anp-csv.js';
import { AppModule } from '../src/app.module.js';

// Requer PostgreSQL rodando (`docker compose up -d`). Usa um CNPJ fictício e apaga no fim.
describe('Preços da ANP (e2e)', () => {
  const CNPJ = '00000000000191';
  let app: INestApplicationContext;
  let db: DataSource;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = await moduleRef.init();
    db = app.get(DataSource);
    await db.query('DELETE FROM stations WHERE cnpj = $1', [CNPJ]);
    await db.query(
      `INSERT INTO stations (source, cnpj, name, location)
       VALUES ('anp', $1, 'Posto de teste', ST_SetSRID(ST_MakePoint(-56.1, -15.6), 4326)::geography)`,
      [CNPJ],
    );
  });

  afterAll(async () => {
    await db.query('DELETE FROM stations WHERE cnpj = $1', [CNPJ]); // cascata apaga os preços
    await app.close();
  });

  it('reimportar o mesmo CSV não duplica preços', async () => {
    const rows: AnpPriceRow[] = [
      { cnpj: CNPJ, fuel: 'gasolina', value: 6.49, collectedOn: '2026-11-25' },
      { cnpj: CNPJ, fuel: 'etanol', value: 4.59, collectedOn: '2026-11-25' },
      { cnpj: '11111111000111', fuel: 'gasolina', value: 6.0, collectedOn: '2026-11-25' },
    ];
    const importer = app.get(AnpImportService);

    const first = await importer.savePrices(rows);
    const second = await importer.savePrices(rows);

    expect(first).toEqual({ rows: 3, inserted: 2, unknownCnpjs: 1 });
    expect(second.inserted).toBe(0);
    const [{ count }] = (await db.query(
      'SELECT count(*)::int AS count FROM prices p JOIN stations s ON s.id = p.station_id WHERE s.cnpj = $1',
      [CNPJ],
    )) as Array<{ count: number }>;
    expect(count).toBe(2);
  });
});
