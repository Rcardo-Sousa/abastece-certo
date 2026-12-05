import { applyDecorators } from '@nestjs/common';
import { Expose, Transform } from 'class-transformer';

/** Ausente ou vazio usa `defaultValue` (ex.: combustível padrão "gasolina"). */
export function TransformDefault<T>(defaultValue: T) {
    return applyDecorators(
        Expose(),
        Transform(({ value }) => (value === undefined || value === null || value === '' ? defaultValue : value)),
    );
}
