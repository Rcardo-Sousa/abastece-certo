import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class SandboxCleanTestContextDto {
    @ApiProperty({
        format: 'uuid',
        example: '4083ed8b-b780-446e-9348-b60a09c12619',
        description: 'Id do posto de teste a apagar.',
    })
    @IsUUID('all', { message: '"stationId" deve ser um id de posto válido.' })
    stationId: string;
}
