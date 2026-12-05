import { BadRequestException, type INestApplication, ValidationPipe, type ValidationError } from '@nestjs/common';

/** "lat" e, em objetos aninhados, "endereco.cidade". */
function collectMessages(error: ValidationError, parentPath = ''): string[] {
    const path = parentPath ? `${parentPath}.${error.property}` : error.property;
    const own = Object.values(error.constraints ?? {});
    const children = (error.children ?? []).flatMap((child) => collectMessages(child, path));
    return [...own, ...children];
}

/**
 * Valida todo body, query e param com os DTOs (class-validator).
 * - `transform`: a query chega como DTO, com números já convertidos.
 * - `whitelist`: campos que o DTO não declara são descartados.
 * Erro: 400 com `code: VALIDATION_ERROR` e a lista de problemas em `data`.
 */
export function configValidationPipe(app: INestApplication) {
    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
            whitelist: true,
            exceptionFactory: (errors) =>
                new BadRequestException({
                    code: 'VALIDATION_ERROR',
                    data: [...new Set(errors.flatMap((error) => collectMessages(error)))],
                }),
        }),
    );
}
