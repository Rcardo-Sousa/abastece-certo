import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/** Resumo da importação da ANP (cadastro + preços das últimas 4 semanas). */
export class AnpImport {
    @Expose()
    @ApiProperty({ description: 'true se outra importação já estava rodando e esta foi ignorada' })
    skipped: boolean;

    @Expose()
    @ApiProperty()
    registry: number;

    @Expose()
    @ApiProperty()
    linked: number;

    @Expose()
    @ApiProperty()
    created: number;

    @Expose()
    @ApiProperty()
    rows: number;

    @Expose()
    @ApiProperty()
    inserted: number;

    @Expose()
    @ApiProperty()
    unknownCnpjs: number;
}
