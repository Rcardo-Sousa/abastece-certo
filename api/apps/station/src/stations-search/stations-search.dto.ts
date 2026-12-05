import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

const Q_MESSAGE = 'Parâmetro "q" deve ter de 2 a 80 caracteres.';

/** GET /api/stations/search?q=shell */
export class StationsSearchDto {
    @ApiProperty({
        example: 'shell',
        minLength: 2,
        maxLength: 80,
        description: 'Texto procurado no nome, bandeira, endereço ou cidade (sem diferenciar acentos ou maiúsculas).',
    })
    @Expose()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString({ message: Q_MESSAGE })
    @Length(2, 80, { message: Q_MESSAGE })
    q: string;
}
