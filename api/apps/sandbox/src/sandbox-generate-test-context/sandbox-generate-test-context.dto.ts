import { ApiPropertyOptional } from '@nestjs/swagger';
import { ValidateIf } from 'class-validator';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';

/** Onde criar o posto de teste. Padrão: fora de Cuiabá, longe dos postos reais. */
export class SandboxGenerateTestContextDto {
    @ApiPropertyOptional({
        default: -15.0,
        example: -15.0,
        description: 'Latitude aproximada do posto de teste (recebe um desvio aleatório de até ~500 m).',
    })
    @ValidateIf((_, value) => value !== undefined)
    @IsNumberBetween(-90, 90)
    lat?: number;

    @ApiPropertyOptional({ default: -57.5, example: -57.5, description: 'Longitude aproximada do posto de teste.' })
    @ValidateIf((_, value) => value !== undefined)
    @IsNumberBetween(-180, 180)
    lng?: number;
}
