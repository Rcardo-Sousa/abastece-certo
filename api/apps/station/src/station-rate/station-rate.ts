import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/** Novo resumo das avaliações do posto, já com a que acabou de entrar. */
export class StationRate {
    @Expose()
    @ApiProperty({ nullable: true, type: Number, example: 4.5, description: 'Nova média do posto (1 a 5, uma casa).' })
    average: number | null;

    @Expose()
    @ApiProperty({ example: 2, description: 'Total de avaliações do posto, já com esta.' })
    count: number;
}
