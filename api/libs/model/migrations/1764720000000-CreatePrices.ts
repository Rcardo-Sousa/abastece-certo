import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Preços de combustível e ligação dos postos com o cadastro da ANP (pelo CNPJ).
 * Postos que só existem no cadastro da ANP não têm referência do OpenStreetMap.
 */
export class CreatePrices1764720000000 implements MigrationInterface {
    name = 'CreatePrices1764720000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      ALTER TABLE stations
        ALTER COLUMN osm_ref DROP NOT NULL,
        ADD COLUMN cnpj varchar(14) UNIQUE,
        ADD COLUMN source varchar(10) NOT NULL DEFAULT 'osm'
          CHECK (source IN ('osm', 'anp'))
    `);

        await queryRunner.query(`
      CREATE TABLE prices (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        station_id uuid NOT NULL REFERENCES stations (id) ON DELETE CASCADE,
        fuel varchar(20) NOT NULL CHECK (fuel IN (
          'gasolina', 'gasolina_aditivada', 'etanol', 'diesel', 'diesel_s10', 'gnv'
        )),
        value numeric(6, 3) NOT NULL CHECK (value > 0),
        collected_on date NOT NULL,
        source varchar(10) NOT NULL CHECK (source IN ('anp', 'driver')),
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (station_id, fuel, source, collected_on)
      )
    `);
        await queryRunner.query('CREATE INDEX prices_latest_idx ON prices (station_id, fuel, collected_on DESC)');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE prices');
        await queryRunner.query("DELETE FROM stations WHERE source = 'anp'");
        await queryRunner.query(`
      ALTER TABLE stations
        DROP COLUMN source,
        DROP COLUMN cnpj,
        ALTER COLUMN osm_ref SET NOT NULL
    `);
    }
}
