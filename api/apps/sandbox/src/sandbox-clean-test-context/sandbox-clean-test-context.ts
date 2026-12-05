import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class SandboxCleanTestContext {
    @Expose()
    @ApiProperty({ example: true, description: 'true quando o posto foi apagado.' })
    success: boolean;
}
