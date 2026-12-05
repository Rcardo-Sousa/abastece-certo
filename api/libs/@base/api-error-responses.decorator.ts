import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiNotFoundResponse, ApiTooManyRequestsResponse } from '@nestjs/swagger';
import { ApiErrorResponse } from './dto/api-error.response.js';

interface ApiErrorResponsesOptions {
    /** Quando a rota responde 400 (dados inválidos). */
    badRequest?: string;
    /** Quando a rota responde 404. */
    notFound?: string;
    /** A rota tem limite de envios (ThrottlerGuard). */
    tooManyRequests?: boolean;
}

/** Documenta no Swagger as respostas de erro da rota, todas com o corpo `ApiErrorResponse`. */
export function ApiErrorResponses({ badRequest, notFound, tooManyRequests }: ApiErrorResponsesOptions) {
    return applyDecorators(
        ...(badRequest ? [ApiBadRequestResponse({ type: ApiErrorResponse, description: badRequest })] : []),
        ...(notFound ? [ApiNotFoundResponse({ type: ApiErrorResponse, description: notFound })] : []),
        ...(tooManyRequests
            ? [
                  ApiTooManyRequestsResponse({
                      type: ApiErrorResponse,
                      description: 'Mais de 10 envios por minuto ou 100 por dia do mesmo IP. Tente de novo mais tarde.',
                  }),
              ]
            : []),
    );
}
