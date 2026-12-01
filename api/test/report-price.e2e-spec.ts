import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';

// Requer PostgreSQL e Redis rodando (`docker compose up -d`). Cria um posto de teste e apaga no fim.
describe('POST /api/stations/:id/prices (e2e)', () => {
  const CNPJ = '00000000000272';
  let app: INestApplication<App>;
  let db: DataSource;
  let stationId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    db = app.get(DataSource);
    await db.query('DELETE FROM stations WHERE cnpj = $1', [CNPJ]);
    const [row] = (await db.query(
      `INSERT INTO stations (source, cnpj, name, location)
       VALUES ('anp', $1, 'Posto de teste', ST_SetSRID(ST_MakePoint(-56.1, -15.6), 4326)::geography)
       RETURNING id`,
      [CNPJ],
    )) as Array<{ id: string }>;
    stationId = row!.id;
  });

  afterAll(async () => {
    await db.query('DELETE FROM stations WHERE cnpj = $1', [CNPJ]);
    await app.close();
  });

  const post = (id: string, body: object) =>
    request(app.getHttpServer()).post(`/api/stations/${id}/prices`).send(body);

  it('grava o preço do motorista e o mostra na busca', async () => {
    const response = await post(stationId, { fuel: 'etanol', value: 4.39 }).expect(201);
    expect(response.body).toMatchObject({ fuel: 'etanol', value: 4.39, source: 'driver' });

    const nearby = await request(app.getHttpServer())
      .get('/api/stations?lat=-15.6&lng=-56.1&radius=100')
      .expect(200);
    const station = (nearby.body as Array<{ id: string; prices: unknown[] }>).find(
      (s) => s.id === stationId,
    );
    expect(station?.prices).toEqual([expect.objectContaining({ fuel: 'etanol', value: 4.39 })]);
  });

  it('um novo envio no mesmo dia substitui o anterior', async () => {
    await post(stationId, { fuel: 'etanol', value: 4.29 }).expect(201);
    const [{ count, value }] = (await db.query(
      `SELECT count(*)::int AS count, max(value)::float AS value
         FROM prices WHERE station_id = $1 AND fuel = 'etanol'`,
      [stationId],
    )) as Array<{ count: number; value: number }>;
    expect({ count, value }).toEqual({ count: 1, value: 4.29 });
  });

  it('avaliação entra na média do posto', async () => {
    await request(app.getHttpServer())
      .post(`/api/stations/${stationId}/ratings`)
      .send({ stars: 5 })
      .expect(201);
    const response = await request(app.getHttpServer())
      .post(`/api/stations/${stationId}/ratings`)
      .send({ stars: 4 })
      .expect(201);
    expect(response.body).toEqual({ average: 4.5, count: 2 });

    await request(app.getHttpServer())
      .post(`/api/stations/${stationId}/ratings`)
      .send({ stars: 9 })
      .expect(400);
  });

  it('média da região inclui o preço informado', async () => {
    const response = await request(app.getHttpServer()).get('/api/prices/averages').expect(200);
    expect(response.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ fuel: 'etanol' })]),
    );
  });

  it('rejeita valor absurdo, combustível desconhecido e posto inexistente', async () => {
    await post(stationId, { fuel: 'etanol', value: 43.9 }).expect(400);
    await post(stationId, { fuel: 'querosene', value: 5 }).expect(400);
    await post('00000000-0000-4000-8000-000000000000', { fuel: 'etanol', value: 4 }).expect(404);
    await post('nao-e-uuid', { fuel: 'etanol', value: 4 }).expect(400);
  });
});
