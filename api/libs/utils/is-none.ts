/** `null`, `undefined` ou texto vazio. */
export function isNone(value: unknown): value is null | undefined | '' {
    return value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
}
