import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Avaliações dos postos pelos motoristas: de 1 a 5 estrelas. */
export class CreateRatings1764806400000 implements MigrationInterface {
    name = 'CreateRatings1764806400000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
      CREATE TABLE station_ratings (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        station_id uuid NOT NULL REFERENCES stations (id) ON DELETE CASCADE,
        stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
        await queryRunner.query('CREATE INDEX station_ratings_station_idx ON station_ratings (station_id)');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE station_ratings');
    }
}
