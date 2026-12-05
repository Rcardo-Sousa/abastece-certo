import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Busca de postos sem diferenciar acento ("varzea" acha "Várzea"). */
export class EnableUnaccent1764892800000 implements MigrationInterface {
    name = 'EnableUnaccent1764892800000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('CREATE EXTENSION IF NOT EXISTS unaccent');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP EXTENSION IF EXISTS unaccent');
    }
}
