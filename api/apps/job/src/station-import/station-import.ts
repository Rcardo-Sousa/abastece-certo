import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class StationImport {
    @Expose()
    @ApiProperty({ description: 'Postos importados ou atualizados' })
    count: number;
}
