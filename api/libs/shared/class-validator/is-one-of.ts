import { applyDecorators } from '@nestjs/common';
import { IsIn, type ValidationArguments } from 'class-validator';

/** Valor de uma lista fechada (um enum), com a lista na mensagem de erro. */
export function IsOneOf(values: Record<string, string> | readonly string[]) {
    const allowed = Array.isArray(values) ? [...values] : Object.values(values);
    return applyDecorators(
        IsIn(allowed, {
            message: ({ property }: ValidationArguments) =>
                `Parâmetro "${property}" deve ser um de: ${allowed.join(', ')}.`,
        }),
    );
}
