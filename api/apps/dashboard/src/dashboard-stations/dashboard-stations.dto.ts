import { ApiPropertyOptional } from '@nestjs/swagger';
import { ValidateIf } from 'class-validator';
import { DASHBOARD_DEFAULT_DAYS } from '#lib/model/constants/dashboard.constants.js';
import { CityEnum } from '#lib/model/enums/city.enum.js';
import { DashboardSortEnum } from '#lib/model/enums/dashboard-sort.enum.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';
import { IsOneOf } from '#lib/shared/class-validator/is-one-of.js';
import { TransformDefault } from '#lib/shared/custom-class-transformer/transform-default.js';
import { TransformNumber } from '#lib/shared/custom-class-transformer/transform-number.js';
import { TransformOptional } from '#lib/shared/custom-class-transformer/transform-optional.js';

/** GET /api/dashboard/stations?days&city&fuel&page&sort */
export class DashboardStationsDto {
    @ApiPropertyOptional({
        default: DASHBOARD_DEFAULT_DAYS,
        minimum: 7,
        maximum: 365,
        example: 90,
        description: 'Período em dias (último preço de cada posto dentro dele).',
    })
    @TransformNumber(DASHBOARD_DEFAULT_DAYS)
    @IsNumberBetween(7, 365)
    days: number;

    @ApiPropertyOptional({ enum: CityEnum, enumName: 'CityEnum', description: 'Só postos desta cidade.' })
    @TransformOptional()
    @ValidateIf((_, value) => value !== undefined)
    @IsOneOf(CityEnum)
    city?: CityEnum;

    @ApiPropertyOptional({
        enum: FuelEnum,
        enumName: 'FuelEnum',
        default: FuelEnum.GASOLINA,
        description: 'Combustível da tabela.',
    })
    @TransformDefault(FuelEnum.GASOLINA)
    @IsOneOf(FuelEnum)
    fuel: FuelEnum;

    @ApiPropertyOptional({
        default: 1,
        minimum: 1,
        maximum: 1000,
        example: 1,
        description: 'Página (20 linhas por página).',
    })
    @TransformNumber(1)
    @IsNumberBetween(1, 1000)
    page: number;

    @ApiPropertyOptional({
        enum: DashboardSortEnum,
        enumName: 'DashboardSortEnum',
        default: DashboardSortEnum.PRICE,
        description: '`price`: mais barato primeiro. `name`: A a Z. `date`: coleta mais recente primeiro.',
    })
    @TransformDefault(DashboardSortEnum.PRICE)
    @IsOneOf(DashboardSortEnum)
    sort: DashboardSortEnum;
}
