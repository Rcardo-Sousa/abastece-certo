import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Corpo de toda resposta de erro da API (montado pelo filtro em libs/shared/custom-interceptor). */
export class ApiErrorResponse {
    @ApiProperty({ example: 'NotFoundException', description: 'Tipo do erro (classe da exceção no NestJS).' })
    exception: string;

    @ApiProperty({
        example: 'StationHistoryService.STATION_NOT_FOUND',
        description:
            'Código estável para o cliente tratar o erro: `NomeDoService.CODIGO` para regras de negócio, ' +
            '`VALIDATION_ERROR` para dados inválidos.',
    })
    code: string;

    @ApiProperty({
        example: 'Posto não encontrado.',
        description: 'Mensagem em português, pronta para mostrar ao usuário.',
    })
    message: string;

    @ApiPropertyOptional({
        type: [String],
        example: ['Parâmetro "lat" deve ser um número entre -90 e 90.'],
        description: 'Em `VALIDATION_ERROR`: todos os problemas encontrados (o `message` é o primeiro deles).',
    })
    data?: string[];

    @ApiProperty({ example: 404, description: 'Código HTTP.' })
    statusCode: number;

    @ApiProperty({
        example: '/api/stations/00000000-0000-4000-8000-000000000000/history',
        description: 'Rota chamada.',
    })
    path: string;
}
