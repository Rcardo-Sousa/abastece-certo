import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Postos de combustível, com localização geográfica para busca por raio. */
export class CreateStations1764633600000 implements MigrationInterface {
    name = 'CreateStations1764633600000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE stations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        osm_ref varchar(32) NOT NULL UNIQUE,
        name varchar(200),
        brand varchar(100),
        address varchar(300),
        city varchar(100),
        location geography(Point, 4326) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
        await queryRunner.query('CREATE INDEX stations_location_idx ON stations USING GIST (location)');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE stations');
    }
}
