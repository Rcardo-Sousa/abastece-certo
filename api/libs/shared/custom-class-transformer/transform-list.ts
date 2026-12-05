import { applyDecorators } from '@nestjs/common';
import { Expose, Transform } from 'class-transformer';
import { splitList } from '#lib/utils/split-list.js';

/** `?ids=a,b,c` vira ["a", "b", "c"]. Ausente fica `undefined`. */
export function TransformList() {
    return applyDecorators(
        Expose(),
        Transform(({ value }) => (value === undefined || value === '' ? undefined : splitList(value))),
    );
}
