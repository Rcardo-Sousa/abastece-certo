import { BadRequestException } from '@nestjs/common';
import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

/**
 * Valida um payload com o DTO fora de uma requisição HTTP (jobs e comandos de terminal),
 * do mesmo jeito que o ValidationPipe faz nas rotas.
 */
export function validateOrThrow<T extends object>(dto: ClassConstructor<T>, payload: object): T {
    const instance = plainToInstance(dto, payload);
    const errors = validateSync(instance, { whitelist: true });
    const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}));
    if (messages.length > 0) {
        throw new BadRequestException({ code: 'VALIDATION_ERROR', data: [...new Set(messages)] });
    }
    return instance;
}
