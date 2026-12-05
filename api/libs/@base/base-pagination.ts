import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/** Página de uma lista: o site usa `page`, `pageSize` e `total` para montar a paginação. */
export abstract class BasePagination<Row> {
    @Expose()
    @ApiProperty({ example: 1, description: 'Página atual (começa em 1).' })
    page: number;

    @Expose()
    @ApiProperty({ example: 20, description: 'Linhas por página.' })
    pageSize: number;

    @Expose()
    @ApiProperty({ example: 75, description: 'Total de linhas em todas as páginas.' })
    total: number;

    abstract rows: Row[];
}
