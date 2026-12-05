import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, ValidateIf } from 'class-validator';
import { DASHBOARD_DEFAULT_DAYS } from '#lib/model/constants/dashboard.constants.js';
import { CityEnum } from '#lib/model/enums/city.enum.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';
import { IsOneOf } from '#lib/shared/class-validator/is-one-of.js';
import { TransformNumber } from '#lib/shared/custom-class-transformer/transform-number.js';
import { TransformOptional } from '#lib/shared/custom-class-transformer/transform-optional.js';

/** Filtros do painel e dos históricos: ?days (7 a 365, padrão 90) &city &fuel &stationId. */
export class PriceFilterDto {
    @ApiPropertyOptional({
        default: DASHBOARD_DEFAULT_DAYS,
        minimum: 7,
        maximum: 365,
        example: 90,
        description: 'Período em dias, contado para trás a partir de hoje (data da coleta do preço).',
    })
    @TransformNumber(DASHBOARD_DEFAULT_DAYS)
    @IsNumberBetween(7, 365)
    days: number;

    @ApiPropertyOptional({
        enum: CityEnum,
        enumName: 'CityEnum',
        description: 'Só postos desta cidade. Sem o filtro: Cuiabá e Várzea Grande juntas.',
    })
    @TransformOptional()
    @ValidateIf((_, value) => value !== undefined)
    @IsOneOf(CityEnum)
    city?: CityEnum;

    @ApiPropertyOptional({
        enum: FuelEnum,
        enumName: 'FuelEnum',
        description: 'Só este combustível. Sem o filtro: todos.',
    })
    @TransformOptional()
    @ValidateIf((_, value) => value !== undefined)
    @IsOneOf(FuelEnum)
    fuel?: FuelEnum;

    @ApiPropertyOptional({
        format: 'uuid',
        description: 'Só os preços deste posto (usado no gráfico do detalhe do posto).',
    })
    @TransformOptional()
    @ValidateIf((_, value) => value !== undefined)
    @IsUUID('all', { message: 'Parâmetro "stationId" deve ser um id de posto válido.' })
    stationId?: string;
}
