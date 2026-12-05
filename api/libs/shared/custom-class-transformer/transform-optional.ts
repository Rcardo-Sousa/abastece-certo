import { applyDecorators } from '@nestjs/common';
import { Expose, Transform } from 'class-transformer';

/** Filtro opcional: `?city=` vazio conta como não informado. */
export function TransformOptional() {
    return applyDecorators(
        Expose(),
        Transform(({ value }) => (value === '' || value === null ? undefined : value)),
    );
}
