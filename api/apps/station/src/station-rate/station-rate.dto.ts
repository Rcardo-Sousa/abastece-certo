import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

const STARS_MESSAGE = '"stars" deve ser um número inteiro de 1 a 5.';

/** POST /api/stations/:stationId/ratings  { "stars": 4 } */
export class StationRateDto {
    @ApiProperty({ minimum: 1, maximum: 5, example: 4, description: 'Nota de 1 a 5 estrelas (número inteiro).' })
    @IsInt({ message: STARS_MESSAGE })
    @Min(1, { message: STARS_MESSAGE })
    @Max(5, { message: STARS_MESSAGE })
    stars: number;
}
