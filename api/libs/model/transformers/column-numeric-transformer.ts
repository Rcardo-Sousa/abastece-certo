import type { ValueTransformer } from 'typeorm';

/** O Postgres devolve `numeric` como texto ("6.490"); a entity trabalha com número. */
export class ColumnNumericTransformer implements ValueTransformer {
    to(value: number | null): number | null {
        return value;
    }

    from(value: string | null): number | null {
        return value === null ? null : Number(value);
    }
}
