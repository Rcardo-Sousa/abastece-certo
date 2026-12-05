import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class AnpHistoryImport {
    @Expose()
    @ApiProperty()
    skipped: boolean;

    @Expose()
    @ApiProperty()
    rows: number;

    @Expose()
    @ApiProperty()
    inserted: number;
}
