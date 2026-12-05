import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Habilita o PostGIS, usado para buscar postos por distância. */
export class EnablePostgis1764547200000 implements MigrationInterface {
    name = 'EnablePostgis1764547200000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('CREATE EXTENSION IF NOT EXISTS postgis');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP EXTENSION IF EXISTS postgis');
    }
}
