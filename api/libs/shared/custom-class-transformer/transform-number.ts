import { applyDecorators } from '@nestjs/common';
import { Expose, Transform } from 'class-transformer';

/**
 * Query string chega como texto: "5000" vira 5000. Ausente ou vazio usa `defaultValue`.
 * Texto que não é número vira NaN e a validação recusa.
 */
export function TransformNumber(defaultValue?: number) {
    return applyDecorators(
        Expose(),
        Transform(({ value }) => {
            if (value === undefined || value === null || value === '') return defaultValue;
            return typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
        }),
    );
}
