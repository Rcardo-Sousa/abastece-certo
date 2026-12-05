import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { CustomConfigDatabase } from '#lib/shared/custom-config/custom-config.database.js';
import { CustomConfigModule } from '#lib/shared/custom-config/custom-config.module.js';
import { REPOSITORIES } from './repositories.js';
import { buildTypeOrmConfig } from './typeorm.config.js';

/**
 * Banco de dados: conexão, entities e repositories.
 * Qualquer módulo que precise do banco importa o ModelModule e injeta o repository.
 */
@Module({
    imports: [
        CustomConfigModule,
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                ...buildTypeOrmConfig(configService.getOrThrow<CustomConfigDatabase>('database')),
                // Aplica migrations pendentes ao subir a API (uma instância por vez).
                migrationsRun: true,
            }),
        }),
    ],
    providers: [...REPOSITORIES],
    exports: [...REPOSITORIES],
})
export class ModelModule {}
