import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    STATION_DEFAULT_RADIUS_METERS,
    STATION_MAX_RADIUS_METERS,
    STATION_MIN_RADIUS_METERS,
} from '#lib/model/constants/station.constants.js';
import { IsNumberBetween } from '#lib/shared/class-validator/is-number-between.js';
import { TransformNumber } from '#lib/shared/custom-class-transformer/transform-number.js';

/** ?lat&lng&radius das buscas por posição (mapa e ranking). */
export class StationLocationDto {
    @ApiProperty({
        example: -15.601,
        minimum: -90,
        maximum: 90,
        description: 'Latitude do ponto de referência: posição do motorista ou centro do mapa.',
    })
    @TransformNumber()
    @IsNumberBetween(-90, 90)
    lat: number;

    @ApiProperty({
        example: -56.097,
        minimum: -180,
        maximum: 180,
        description: 'Longitude do ponto de referência.',
    })
    @TransformNumber()
    @IsNumberBetween(-180, 180)
    lng: number;

    @ApiPropertyOptional({
        default: STATION_DEFAULT_RADIUS_METERS,
        minimum: STATION_MIN_RADIUS_METERS,
        maximum: STATION_MAX_RADIUS_METERS,
        example: 5000,
        description: 'Raio da busca em metros, a partir de lat/lng.',
    })
    @TransformNumber(STATION_DEFAULT_RADIUS_METERS)
    @IsNumberBetween(STATION_MIN_RADIUS_METERS, STATION_MAX_RADIUS_METERS)
    radius: number;
}
