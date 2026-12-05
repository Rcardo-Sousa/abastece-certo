import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

/** Converte e valida um payload como o ValidationPipe faz na rota; devolve o DTO e as mensagens de erro. */
export function validateDto<T extends object>(dto: ClassConstructor<T>, payload: unknown) {
    const instance = plainToInstance(dto, payload ?? {});
    const errors = validateSync(instance, { whitelist: true }).flatMap((error) =>
        Object.values(error.constraints ?? {}),
    );
    return { instance, errors: [...new Set(errors)] };
}
